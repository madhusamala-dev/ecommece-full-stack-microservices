import api from './axios';
import { ApiResponse, Order, CartItem, OrderItem } from '../types';

export const cartApi = {
  getCart: () =>
    api.get<ApiResponse<CartItem[]>>('/cart'),

  addToCart: (item: CartItem) =>
    api.post<ApiResponse<CartItem[]>>('/cart/add', item),

  updateQuantity: (productId: string, quantity: number) =>
    api.put<ApiResponse<CartItem[]>>(`/cart/update/${productId}`, null, {
      params: { quantity },
    }),

  removeFromCart: (productId: string) =>
    api.delete<ApiResponse<CartItem[]>>(`/cart/remove/${productId}`),

  clearCart: () =>
    api.delete<ApiResponse<null>>('/cart/clear'),
};

export const orderApi = {
  createOrder: (items: OrderItem[], shippingAddress: string, billingAddress: string) =>
    api.post<ApiResponse<Order>>('/orders', { items, shippingAddress, billingAddress }),

  getOrder: (orderId: number) =>
    api.get<ApiResponse<Order>>(`/orders/${orderId}`),

  getMyOrders: (page = 0, size = 10) =>
    api.get<ApiResponse<Order[]>>('/orders/my-orders', {
      params: { page, size },
    }),

  getAllOrders: (page = 0, size = 10) =>
    api.get<ApiResponse<Order[]>>('/orders/all', {
      params: { page, size },
    }),

  updateOrderStatus: (orderId: number, status: string) =>
    api.put<ApiResponse<Order>>(`/orders/${orderId}/status`, null, {
      params: { status },
    }),
};
