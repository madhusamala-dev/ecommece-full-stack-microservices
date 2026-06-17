package com.ecommerce.user.mapper;

import com.ecommerce.user.dto.AddressDto;
import com.ecommerce.user.dto.UserProfileDto;
import com.ecommerce.user.dto.WishlistItemDto;
import com.ecommerce.user.entity.Address;
import com.ecommerce.user.entity.UserProfile;
import com.ecommerce.user.entity.WishlistItem;
import java.util.ArrayList;
import java.util.List;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-15T10:13:26+0530",
    comments = "version: 1.6.3, compiler: javac, environment: Java 21.0.9 (Oracle Corporation)"
)
@Component
public class UserMapperImpl implements UserMapper {

    @Override
    public UserProfileDto toUserProfileDto(UserProfile userProfile) {
        if ( userProfile == null ) {
            return null;
        }

        UserProfileDto.UserProfileDtoBuilder userProfileDto = UserProfileDto.builder();

        userProfileDto.id( userProfile.getId() );
        userProfileDto.email( userProfile.getEmail() );
        userProfileDto.firstName( userProfile.getFirstName() );
        userProfileDto.lastName( userProfile.getLastName() );
        userProfileDto.phone( userProfile.getPhone() );
        userProfileDto.avatarUrl( userProfile.getAvatarUrl() );
        userProfileDto.addresses( toAddressDtoList( userProfile.getAddresses() ) );
        userProfileDto.wishlistItems( toWishlistItemDtoList( userProfile.getWishlistItems() ) );

        return userProfileDto.build();
    }

    @Override
    public List<UserProfileDto> toUserProfileDtoList(List<UserProfile> userProfiles) {
        if ( userProfiles == null ) {
            return null;
        }

        List<UserProfileDto> list = new ArrayList<UserProfileDto>( userProfiles.size() );
        for ( UserProfile userProfile : userProfiles ) {
            list.add( toUserProfileDto( userProfile ) );
        }

        return list;
    }

    @Override
    public AddressDto toAddressDto(Address address) {
        if ( address == null ) {
            return null;
        }

        AddressDto.AddressDtoBuilder addressDto = AddressDto.builder();

        addressDto.id( address.getId() );
        addressDto.street( address.getStreet() );
        addressDto.city( address.getCity() );
        addressDto.state( address.getState() );
        addressDto.zipCode( address.getZipCode() );
        addressDto.country( address.getCountry() );
        addressDto.label( address.getLabel() );
        addressDto.phone( address.getPhone() );

        return addressDto.build();
    }

    @Override
    public List<AddressDto> toAddressDtoList(List<Address> addresses) {
        if ( addresses == null ) {
            return null;
        }

        List<AddressDto> list = new ArrayList<AddressDto>( addresses.size() );
        for ( Address address : addresses ) {
            list.add( toAddressDto( address ) );
        }

        return list;
    }

    @Override
    public Address toAddress(AddressDto addressDto) {
        if ( addressDto == null ) {
            return null;
        }

        Address.AddressBuilder address = Address.builder();

        address.street( addressDto.getStreet() );
        address.city( addressDto.getCity() );
        address.state( addressDto.getState() );
        address.zipCode( addressDto.getZipCode() );
        address.country( addressDto.getCountry() );
        address.label( addressDto.getLabel() );
        address.phone( addressDto.getPhone() );

        return address.build();
    }

    @Override
    public WishlistItemDto toWishlistItemDto(WishlistItem wishlistItem) {
        if ( wishlistItem == null ) {
            return null;
        }

        WishlistItemDto.WishlistItemDtoBuilder wishlistItemDto = WishlistItemDto.builder();

        wishlistItemDto.id( wishlistItem.getId() );
        wishlistItemDto.productId( wishlistItem.getProductId() );
        wishlistItemDto.addedAt( wishlistItem.getAddedAt() );

        return wishlistItemDto.build();
    }

    @Override
    public List<WishlistItemDto> toWishlistItemDtoList(List<WishlistItem> wishlistItems) {
        if ( wishlistItems == null ) {
            return null;
        }

        List<WishlistItemDto> list = new ArrayList<WishlistItemDto>( wishlistItems.size() );
        for ( WishlistItem wishlistItem : wishlistItems ) {
            list.add( toWishlistItemDto( wishlistItem ) );
        }

        return list;
    }
}
