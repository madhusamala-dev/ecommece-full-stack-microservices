package com.ecommerce.auth.redis;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpRedisService {

    private final StringRedisTemplate redisTemplate;
    private static final String OTP_PREFIX = "OTP:";
    private static final long OTP_TTL_MINUTES = 5;

    public void storeOtp(String email, String otp) {
        String key = OTP_PREFIX + email;
        redisTemplate.opsForValue().set(key, otp, OTP_TTL_MINUTES, TimeUnit.MINUTES);
        log.info("OTP stored for email: {} with TTL: {} minutes", email, OTP_TTL_MINUTES);
    }

    public String getOtp(String email) {
        String key = OTP_PREFIX + email;
        return redisTemplate.opsForValue().get(key);
    }

    public boolean validateOtp(String email, String otp) {
        String storedOtp = getOtp(email);
        if (storedOtp == null) {
            log.warn("No OTP found for email: {}", email);
            return false;
        }
        boolean isValid = storedOtp.equals(otp);
        if (isValid) {
            deleteOtp(email);
            log.info("OTP validated successfully for email: {}", email);
        } else {
            log.warn("Invalid OTP provided for email: {}", email);
        }
        return isValid;
    }

    public void deleteOtp(String email) {
        String key = OTP_PREFIX + email;
        redisTemplate.delete(key);
        log.info("OTP deleted for email: {}", email);
    }
}
