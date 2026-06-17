import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../types';

interface ProductState {
  selectedProduct: Product | null;
  categories: string[];
  brands: string[];
  searchQuery: string;
  filters: {
    category: string;
    brand: string;
    minPrice: number;
    maxPrice: number;
  };
}

const initialState: ProductState = {
  selectedProduct: null,
  categories: [],
  brands: [],
  searchQuery: '',
  filters: {
    category: '',
    brand: '',
    minPrice: 0,
    maxPrice: 100000,
  },
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
    setCategories: (state, action: PayloadAction<string[]>) => {
      state.categories = action.payload;
    },
    setBrands: (state, action: PayloadAction<string[]>) => {
      state.brands = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<ProductState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.searchQuery = '';
    },
  },
});

export const { setSelectedProduct, setCategories, setBrands, setSearchQuery, setFilters, clearFilters } = productSlice.actions;
export default productSlice.reducer;
