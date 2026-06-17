import api from './axios';
import { ApiResponse, Product, ProductPageResponse } from '../types';

export const productApi = {
  getAll: (page = 0, size = 12, sortBy = 'createdAt', sortDir = 'desc') =>
    api.get<ApiResponse<ProductPageResponse>>('/products', {
      params: { page, size, sortBy, sortDir },
    }),

  getById: (id: string) =>
    api.get<ApiResponse<Product>>(`/products/${id}`),

  getByCode: (code: string) =>
    api.get<ApiResponse<Product>>(`/products/code/${code}`),

  search: (keyword: string, page = 0, size = 12, sortBy = 'relevance', sortDir = 'desc') =>
    api.get<ApiResponse<ProductPageResponse>>('/products/search', {
      params: { keyword, page, size, sortBy, sortDir },
    }),

  getByCategory: (category: string, page = 0, size = 12, sortBy = 'createdAt', sortDir = 'desc') =>
    api.get<ApiResponse<ProductPageResponse>>(`/products/category/${category}`, {
      params: { page, size, sortBy, sortDir },
    }),

  getByBrand: (brand: string, page = 0, size = 12, sortBy = 'createdAt', sortDir = 'desc') =>
    api.get<ApiResponse<ProductPageResponse>>(`/products/brand/${brand}`, {
      params: { page, size, sortBy, sortDir },
    }),

  getCategories: () =>
    api.get<ApiResponse<string[]>>('/products/categories'),

  getBrands: () =>
    api.get<ApiResponse<string[]>>('/products/brands'),

  getBrandsByCategory: (category: string) =>
    api.get<ApiResponse<string[]>>(`/products/brands/${category}`),

  // Admin endpoints
  create: (data: Partial<Product>) =>
    api.post<ApiResponse<Product>>('/products', data),

  update: (id: string, data: Partial<Product>) =>
    api.put<ApiResponse<Product>>(`/products/${id}`, data),

  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/products/${id}`),
};
