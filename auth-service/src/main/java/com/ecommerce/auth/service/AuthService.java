package com.ecommerce.auth.service;

import com.ecommerce.auth.dto.*;
import com.ecommerce.auth.entity.RefreshToken;
import com.ecommerce.auth.entity.Role;
import com.ecommerce.auth.entity.User;
import com.ecommerce.auth.event.ForgotPasswordEvent;
import com.ecommerce.auth.event.OtpEvent;
import com.ecommerce.auth.event.WelcomeEvent;
import com.ecommerce.auth.exception.BusinessException;
import com.ecommerce.auth.exception.ResourceNotFoundException;
import com.ecommerce.auth.producer.EventProducer;
import com.ecommerce.auth.redis.OtpRedisService;
import com.ecommerce.auth.repository.RefreshTokenRepository;
import com.ecommerce.auth.repository.UserRepository;
import com.ecommerce.auth.util.JwtUtil;
import com.ecommerce.auth.util.OtpUtil;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final OtpRedisService otpRedisService;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final OtpUtil otpUtil;
    private final EventProducer eventProducer;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private static final String SIGNUP_PREFIX = "SIGNUP:";
    private static final long SIGNUP_TTL_HOURS = 1;

    @Transactional
    public ApiResponse<Void> signup(SignupRequest request) {
        log.info("Signup request for email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            log.warn("Email already registered: {}", request.getEmail());
            throw new BusinessException("Email already registered");
        }

        String otp = otpUtil.generateOtp();
        otpRedisService.storeOtp(request.getEmail(), otp);

        OtpEvent otpEvent = OtpEvent.builder()
                .email(request.getEmail())
                .otp(otp)
                .firstName(request.getFirstName())
                .eventType("OTP_EVENT")
                .build();
        eventProducer.publishOtpEvent(otpEvent);

        log.info("OTP sent to email: {}", request.getEmail());
        return ApiResponse.success("OTP sent to your email. Please verify to complete registration.");
    }

    @Transactional
    public ApiResponse<AuthResponse> verifyOtp(VerifyOtpRequest request) {
        log.info("OTP verification for email: {}", request.getEmail());

        boolean isValid = otpRedisService.validateOtp(request.getEmail(), request.getOtp());
        if (!isValid) {
            throw new BusinessException("Invalid or expired OTP");
        }

        // Mark OTP as verified by storing a flag in Redis
        String key = SIGNUP_PREFIX + request.getEmail();
        redisTemplate.opsForValue().set(key + ":verified", "true", SIGNUP_TTL_HOURS, TimeUnit.HOURS);

        return ApiResponse.success("OTP verified successfully. Please complete signup.");
    }

    @Transactional
    public ApiResponse<AuthResponse> completeSignup(SignupRequest request) {
        log.info("Completing signup for email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already registered");
        }

        // Verify OTP was validated
        String verifiedKey = SIGNUP_PREFIX + request.getEmail() + ":verified";
        String verified = redisTemplate.opsForValue().get(verifiedKey);
        if (verified == null || !verified.equals("true")) {
            throw new BusinessException("Please verify OTP first");
        }
        redisTemplate.delete(verifiedKey);

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .role(Role.ROLE_USER)
                .emailVerified(true)
                .enabled(true)
                .build();

        user = userRepository.save(user);

        // Generate tokens
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        // Save refresh token
        saveRefreshToken(refreshToken, user);

        // Welcome event
        WelcomeEvent welcomeEvent = WelcomeEvent.builder()
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .eventType("WELCOME_EVENT")
                .build();
        eventProducer.publishWelcomeEvent(welcomeEvent);

        AuthResponse response = buildAuthResponse(accessToken, refreshToken, user);
        log.info("User registered successfully: {}", user.getEmail());

        return ApiResponse.success("Registration successful", response);
    }

    public ApiResponse<AuthResponse> login(LoginRequest request) {
        log.info("Login request for email: {}", request.getEmail());

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BusinessException("Invalid email or password");
        }

        if (!user.isEnabled()) {
            throw new BusinessException("Account is disabled. Please contact support.");
        }

        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        saveRefreshToken(refreshToken, user);

        AuthResponse response = buildAuthResponse(accessToken, refreshToken, user);
        log.info("User logged in successfully: {}", user.getEmail());

        return ApiResponse.success("Login successful", response);
    }

    @Transactional
    public ApiResponse<Void> logout(Long userId, String refreshToken) {
        log.info("Logout request for userId: {}", userId);
        refreshTokenRepository.deleteByUserId(userId);
        return ApiResponse.success("Logged out successfully");
    }

    @Transactional
    public ApiResponse<Void> forgotPassword(ForgotPasswordRequest request) {
        log.info("Forgot password request for email: {}", request.getEmail());

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", request.getEmail()));

        String otp = otpUtil.generateOtp();
        otpRedisService.storeOtp(request.getEmail(), otp);

        ForgotPasswordEvent event = ForgotPasswordEvent.builder()
                .email(request.getEmail())
                .otp(otp)
                .firstName(user.getFirstName())
                .eventType("FORGOT_PASSWORD_EVENT")
                .build();
        eventProducer.publishForgotPasswordEvent(event);

        log.info("Password reset OTP sent to email: {}", request.getEmail());
        return ApiResponse.success("Password reset OTP sent to your email");
    }

    @Transactional
    public ApiResponse<Void> resetPassword(ResetPasswordRequest request) {
        log.info("Reset password for email: {}", request.getEmail());

        boolean isValid = otpRedisService.validateOtp(request.getEmail(), request.getOtp());
        if (!isValid) {
            throw new BusinessException("Invalid or expired OTP");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", request.getEmail()));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        log.info("Password reset successfully for email: {}", request.getEmail());
        return ApiResponse.success("Password reset successfully");
    }

    public ApiResponse<AuthResponse> refreshToken(RefreshTokenRequest request) {
        log.info("Refresh token request");

        RefreshToken storedToken = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new BusinessException("Invalid refresh token"));

        if (storedToken.isRevoked()) {
            throw new BusinessException("Refresh token has been revoked");
        }

        if (storedToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            refreshTokenRepository.delete(storedToken);
            throw new BusinessException("Refresh token has expired");
        }

        User user = userRepository.findById(storedToken.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", storedToken.getUserId()));

        // Revoke old token
        storedToken.setRevoked(true);
        refreshTokenRepository.save(storedToken);

        // Generate new tokens
        String newAccessToken = jwtUtil.generateAccessToken(user);
        String newRefreshToken = jwtUtil.generateRefreshToken(user);
        saveRefreshToken(newRefreshToken, user);

        AuthResponse response = buildAuthResponse(newAccessToken, newRefreshToken, user);
        log.info("Token refreshed successfully for user: {}", user.getEmail());

        return ApiResponse.success("Token refreshed successfully", response);
    }

    @Transactional
    public ApiResponse<Void> resendOtp(ForgotPasswordRequest request) {
        log.info("Resend OTP for email: {}", request.getEmail());

        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        String otp = otpUtil.generateOtp();
        otpRedisService.storeOtp(request.getEmail(), otp);

        OtpEvent otpEvent = OtpEvent.builder()
                .email(request.getEmail())
                .otp(otp)
                .firstName(user != null ? user.getFirstName() : "User")
                .eventType("OTP_EVENT")
                .build();
        eventProducer.publishOtpEvent(otpEvent);

        log.info("OTP resent to email: {}", request.getEmail());
        return ApiResponse.success("OTP resent to your email");
    }

    public ApiResponse<UserDto> validateToken(String token) {
        log.info("Validating token");
        boolean isValid = jwtUtil.validateToken(token);
        if (!isValid) {
            throw new com.ecommerce.auth.exception.JwtException("Invalid or expired token");
        }

        String userId = jwtUtil.getUserIdFromToken(token);
        User user = userRepository.findById(Long.parseLong(userId))
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        UserDto userDto = mapToUserDto(user);
        return ApiResponse.success("Token is valid", userDto);
    }

    private void saveRefreshToken(String token, User user) {
        RefreshToken refreshToken = RefreshToken.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .expiresAt(LocalDateTime.now().plusDays(7))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);
    }

    private AuthResponse buildAuthResponse(String accessToken, String refreshToken, User user) {
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtUtil.getAccessTokenExpiration())
                .user(mapToUserDto(user))
                .build();
    }

    private UserDto mapToUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .emailVerified(user.isEmailVerified())
                .build();
    }
}
