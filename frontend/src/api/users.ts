import api from './axios';
import { ApiResponse, UserProfile, Address, WishlistItem } from '../types';

export const userApi = {
  getProfile: () =>
    api.get<ApiResponse<UserProfile>>('/users/profile'),

  createProfile: (data: Partial<UserProfile>) =>
    api.post<ApiResponse<UserProfile>>('/users/profile', data),

  updateProfile: (data: Partial<UserProfile>) =>
    api.put<ApiResponse<UserProfile>>('/users/profile', data),

  getAddresses: () =>
    api.get<ApiResponse<Address[]>>('/users/addresses'),

  addAddress: (data: Address) =>
    api.post<ApiResponse<Address>>('/users/addresses', data),

  updateAddress: (addressId: number, data: Address) =>
    api.put<ApiResponse<Address>>(`/users/addresses/${addressId}`, data),

  deleteAddress: (addressId: number) =>
    api.delete<ApiResponse<null>>(`/users/addresses/${addressId}`),

  getWishlist: () =>
    api.get<ApiResponse<WishlistItem[]>>('/users/wishlist'),

  addToWishlist: (productId: string) =>
    api.post<ApiResponse<WishlistItem>>(`/users/wishlist/${productId}`),

  removeFromWishlist: (productId: string) =>
    api.delete<ApiResponse<null>>(`/users/wishlist/${productId}`),
};
