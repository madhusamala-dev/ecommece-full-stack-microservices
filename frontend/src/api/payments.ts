import api from './axios';
import { ApiResponse, Payment } from '../types';

export const paymentApi = {
  initiatePayment: (orderId: number, amount: number, paymentMethod?: string) =>
    api.post<ApiResponse<Payment>>('/payments/initiate', {
      orderId, amount, paymentMethod,
    }),

  verifyPayment: (
    paymentId: number,
    transactionId: string,
    razorpayPaymentId: string,
    razorpayOrderId: string,
    razorpaySignature: string
  ) =>
    api.post<ApiResponse<Payment>>('/payments/verify', {
      paymentId,
      transactionId,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
    }),

  getPaymentHistory: () =>
    api.get<ApiResponse<Payment[]>>('/payments/history'),

  getPaymentByOrder: (orderId: number) =>
    api.get<ApiResponse<Payment>>(`/payments/order/${orderId}`),

  processRefund: (paymentId: number) =>
    api.post<ApiResponse<Payment>>(`/payments/${paymentId}/refund`),
};
