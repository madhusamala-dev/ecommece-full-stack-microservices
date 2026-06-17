package com.ecommerce.user.controller;

import com.ecommerce.user.dto.AddressDto;
import com.ecommerce.user.dto.ApiResponse;
import com.ecommerce.user.dto.UserProfileDto;
import com.ecommerce.user.dto.WishlistItemDto;
import com.ecommerce.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> createProfile(@RequestBody UserProfileDto profileDto,
                                                                      @RequestHeader("X-User-Id") Long userId,
                                                                      @RequestHeader("X-User-Email") String email) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createProfile(userId, email, profileDto.getFirstName(), profileDto.getLastName()));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> getProfile(@RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(userService.getProfile(userId));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateProfile(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody UserProfileDto profileDto) {
        return ResponseEntity.ok(userService.updateProfile(userId, profileDto));
    }

    @GetMapping("/profile/email/{email}")
    public ResponseEntity<ApiResponse<UserProfileDto>> getProfileByEmail(@PathVariable String email) {
        return ResponseEntity.ok(userService.getProfileByEmail(email));
    }

    // Address endpoints

    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<AddressDto>> addAddress(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody AddressDto addressDto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.addAddress(userId, addressDto));
    }

    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<AddressDto>>> getAddresses(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(userService.getAddresses(userId));
    }

    @PutMapping("/addresses/{addressId}")
    public ResponseEntity<ApiResponse<AddressDto>> updateAddress(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long addressId,
            @Valid @RequestBody AddressDto addressDto) {
        return ResponseEntity.ok(userService.updateAddress(userId, addressId, addressDto));
    }

    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long addressId) {
        return ResponseEntity.ok(userService.deleteAddress(userId, addressId));
    }

    // Wishlist endpoints

    @GetMapping("/wishlist")
    public ResponseEntity<ApiResponse<List<WishlistItemDto>>> getWishlist(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(userService.getWishlist(userId));
    }

    @PostMapping("/wishlist/{productId}")
    public ResponseEntity<ApiResponse<WishlistItemDto>> addToWishlist(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String productId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.addToWishlist(userId, productId));
    }

    @DeleteMapping("/wishlist/{productId}")
    public ResponseEntity<ApiResponse<Void>> removeFromWishlist(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String productId) {
        return ResponseEntity.ok(userService.removeFromWishlist(userId, productId));
    }
}
