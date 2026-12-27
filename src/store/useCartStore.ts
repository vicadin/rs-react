import { create } from 'zustand';
import type { CartItemsMap } from '../types/shop';

export interface CartState {
  items: CartItemsMap;
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: {},
  addItem: (productId) => {
    if (!Number.isInteger(productId) || productId <= 0) {
      return;
    }
    set((state) => {
      const current = state.items[productId] ?? 0;
      return {
        items: {
          ...state.items,
          [productId]: current + 1,
        },
      };
    });
  },
  removeItem: (productId) => {
    set((state) => {
      if (!(productId in state.items)) {
        return state;
      }
      const nextItems: CartItemsMap = {};
      for (const [key, qty] of Object.entries(state.items)) {
        const id = Number(key);
        if (id !== productId) {
          nextItems[id] = qty;
        }
      }
      return { items: nextItems };
    });
  },
  updateQuantity: (productId, quantity) => {
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isFinite(quantity)) {
      return;
    }
    const normalizedQty = Math.floor(quantity);
    set((state) => {
      if (normalizedQty <= 0) {
        if (!(productId in state.items)) {
          return state;
        }
        const nextItems: CartItemsMap = {};
        for (const [key, qty] of Object.entries(state.items)) {
          const id = Number(key);
          if (id !== productId) {
            nextItems[id] = qty;
          }
        }
        return { items: nextItems };
      }
      if (state.items[productId] === normalizedQty) {
        return state;
      }
      return {
        items: {
          ...state.items,
          [productId]: normalizedQty,
        },
      };
    });
  },
  clearCart: () => {
    set({ items: {} });
  },
}));
