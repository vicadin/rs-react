import { create } from 'zustand';
import catalogData from '../data/products.json';
import type { FilterCategory, LoadStatus, Product } from '../types/shop';

const defaultProducts: Product[] = catalogData as Product[];

export interface ProductsState {
  products: Product[];
  selectedCategory: FilterCategory;
  status: LoadStatus;
  error: string | null;
  loadProducts: (source?: Product[]) => void;
  setSelectedCategory: (category: FilterCategory) => void;
  reset: () => void;
}

export const useProductsStore = create<ProductsState>((set) => ({
  products: defaultProducts,
  selectedCategory: 'All',
  status: 'success',
  error: null,
  loadProducts: (source = defaultProducts) => {
    set({
      products: source,
      status: 'success',
      error: null,
    });
  },
  setSelectedCategory: (selectedCategory) => {
    set({ selectedCategory });
  },
  reset: () => {
    set({
      products: defaultProducts,
      selectedCategory: 'All',
      status: 'success',
      error: null,
    });
  },
}));
