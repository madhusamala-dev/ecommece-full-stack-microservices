// API Response
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
}

// Auth Types
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  emailVerified: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

// Product Types
export interface Product {
  id: string;
  productCode: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  brand: string;
  category: string;
  images: string[];
  rating: number;
  reviewCount: number;
  specifications: Record<string, string>;
  active: boolean;
}

export interface ProductPageResponse {
  content: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
  empty: boolean;
}

// Order Types
export interface OrderItem {
  id?: number;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  shippingAddress: string;
  billingAddress: string;
  paymentId: string;
  createdAt: string;
  orderItems: OrderItem[];
}

// Payment Types
export interface Payment {
  id: number;
  orderId: number;
  userId: number;
  paymentReference: string;
  amount: number;
  status: string;
  paymentMethod: string;
  transactionId: string;
  paymentLink: string;
  createdAt: string;
}

// Cart Types
export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  subtotal: number;
}

// Address Types
export interface Address {
  id?: number;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  label: string;
  isDefault: boolean;
  phone: string;
}

// User Profile
export interface UserProfile {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  avatarUrl: string;
  addresses: Address[];
  wishlistItems: WishlistItem[];
}

export interface WishlistItem {
  id: number;
  productId: string;
  addedAt: string;
}
