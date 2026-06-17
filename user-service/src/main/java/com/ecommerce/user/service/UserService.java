package com.ecommerce.user.service;

import com.ecommerce.user.dto.AddressDto;
import com.ecommerce.user.dto.ApiResponse;
import com.ecommerce.user.dto.UserProfileDto;
import com.ecommerce.user.dto.WishlistItemDto;
import com.ecommerce.user.entity.Address;
import com.ecommerce.user.entity.UserProfile;
import com.ecommerce.user.entity.WishlistItem;
import com.ecommerce.user.exception.BusinessException;
import com.ecommerce.user.exception.ResourceNotFoundException;
import com.ecommerce.user.mapper.UserMapper;
import com.ecommerce.user.repository.AddressRepository;
import com.ecommerce.user.repository.UserProfileRepository;
import com.ecommerce.user.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserProfileRepository userProfileRepository;
    private final AddressRepository addressRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final UserMapper userMapper;

    @Transactional
    public ApiResponse<UserProfileDto> createProfile(Long userId, String email, String firstName, String lastName) {
        if (userProfileRepository.existsByEmail(email)) {
            throw new BusinessException("Profile already exists for this email");
        }

        UserProfile profile = UserProfile.builder()
                .id(userId)
                .email(email)
                .firstName(firstName)
                .lastName(lastName)
                .build();

        profile = userProfileRepository.save(profile);
        log.info("User profile created for: {}", email);
        return ApiResponse.success("Profile created successfully", userMapper.toUserProfileDto(profile));
    }

    public ApiResponse<UserProfileDto> getProfile(Long userId) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User profile", "id", userId));
        return ApiResponse.success("Profile retrieved successfully", userMapper.toUserProfileDto(profile));
    }

    @Transactional
    public ApiResponse<UserProfileDto> updateProfile(Long userId, UserProfileDto profileDto) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User profile", "id", userId));

        if (profileDto.getFirstName() != null) profile.setFirstName(profileDto.getFirstName());
        if (profileDto.getLastName() != null) profile.setLastName(profileDto.getLastName());
        if (profileDto.getPhone() != null) profile.setPhone(profileDto.getPhone());
        if (profileDto.getAvatarUrl() != null) profile.setAvatarUrl(profileDto.getAvatarUrl());

        profile = userProfileRepository.save(profile);
        log.info("User profile updated for userId: {}", userId);
        return ApiResponse.success("Profile updated successfully", userMapper.toUserProfileDto(profile));
    }

    public ApiResponse<UserProfileDto> getProfileByEmail(String email) {
        UserProfile profile = userProfileRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User profile", "email", email));
        return ApiResponse.success("Profile retrieved successfully", userMapper.toUserProfileDto(profile));
    }

    // Address Management

    @Transactional
    public ApiResponse<AddressDto> addAddress(Long userId, AddressDto addressDto) {
        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User profile", "id", userId));

        Address address = userMapper.toAddress(addressDto);
        address.setUser(profile);

        if (address.isDefault() || profile.getAddresses().isEmpty()) {
            profile.getAddresses().forEach(a -> a.setDefault(false));
        }

        address = addressRepository.save(address);
        log.info("Address added for userId: {}", userId);
        return ApiResponse.success("Address added successfully", userMapper.toAddressDto(address));
    }

    public ApiResponse<List<AddressDto>> getAddresses(Long userId) {
        List<Address> addresses = addressRepository.findByUserId(userId);
        return ApiResponse.success("Addresses retrieved successfully", userMapper.toAddressDtoList(addresses));
    }

    @Transactional
    public ApiResponse<AddressDto> updateAddress(Long userId, Long addressId, AddressDto addressDto) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", addressId));

        if (!address.getUser().getId().equals(userId)) {
            throw new BusinessException("Address does not belong to this user");
        }

        if (addressDto.getStreet() != null) address.setStreet(addressDto.getStreet());
        if (addressDto.getCity() != null) address.setCity(addressDto.getCity());
        if (addressDto.getState() != null) address.setState(addressDto.getState());
        if (addressDto.getZipCode() != null) address.setZipCode(addressDto.getZipCode());
        if (addressDto.getCountry() != null) address.setCountry(addressDto.getCountry());
        if (addressDto.getLabel() != null) address.setLabel(addressDto.getLabel());
        if (addressDto.getPhone() != null) address.setPhone(addressDto.getPhone());

        if (addressDto.isDefault() && !address.isDefault()) {
            UserProfile profile = address.getUser();
            profile.getAddresses().forEach(a -> a.setDefault(false));
            address.setDefault(true);
        }

        address = addressRepository.save(address);
        log.info("Address updated for userId: {}", userId);
        return ApiResponse.success("Address updated successfully", userMapper.toAddressDto(address));
    }

    @Transactional
    public ApiResponse<Void> deleteAddress(Long userId, Long addressId) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", addressId));

        if (!address.getUser().getId().equals(userId)) {
            throw new BusinessException("Address does not belong to this user");
        }

        addressRepository.delete(address);
        log.info("Address deleted for userId: {}", userId);
        return ApiResponse.success("Address deleted successfully");
    }

    // Wishlist Management

    public ApiResponse<List<WishlistItemDto>> getWishlist(Long userId) {
        List<WishlistItem> items = wishlistItemRepository.findByUserId(userId);
        return ApiResponse.success("Wishlist retrieved successfully", userMapper.toWishlistItemDtoList(items));
    }

    @Transactional
    public ApiResponse<WishlistItemDto> addToWishlist(Long userId, String productId) {
        if (wishlistItemRepository.existsByUserIdAndProductId(userId, productId)) {
            throw new BusinessException("Product already in wishlist");
        }

        UserProfile profile = userProfileRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User profile", "id", userId));

        WishlistItem item = WishlistItem.builder()
                .user(profile)
                .productId(productId)
                .build();

        item = wishlistItemRepository.save(item);
        log.info("Product {} added to wishlist for userId: {}", productId, userId);
        return ApiResponse.success("Product added to wishlist", userMapper.toWishlistItemDto(item));
    }

    @Transactional
    public ApiResponse<Void> removeFromWishlist(Long userId, String productId) {
        WishlistItem item = wishlistItemRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item", "productId", productId));
        wishlistItemRepository.delete(item);
        log.info("Product {} removed from wishlist for userId: {}", productId, userId);
        return ApiResponse.success("Product removed from wishlist");
    }
}
