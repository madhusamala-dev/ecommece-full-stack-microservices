import api from './axios';
import { ApiResponse, AuthResponse, LoginRequest, SignupRequest, User } from '../types';

export const authApi = {
  signup: (data: SignupRequest) =>
    api.post<ApiResponse<null>>('/auth/signup', data),

  verifyOtp: (email: string, otp: string) =>
    api.post<ApiResponse<AuthResponse>>('/auth/verify-otp', { email, otp }),

  completeSignup: (data: SignupRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/complete-signup', data),

  login: (data: LoginRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data),

  logout: () =>
    api.post<ApiResponse<null>>('/auth/logout'),

  forgotPassword: (email: string) =>
    api.post<ApiResponse<null>>('/auth/forgot-password', { email }),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    api.post<ApiResponse<null>>('/auth/reset-password', { email, otp, newPassword }),

  refreshToken: (refreshToken: string) =>
    api.post<ApiResponse<AuthResponse>>('/auth/refresh', { refreshToken }),

  resendOtp: (email: string) =>
    api.post<ApiResponse<null>>('/auth/resend-otp', { email }),

  validateToken: () =>
    api.post<ApiResponse<User>>('/auth/validate-token'),
};
