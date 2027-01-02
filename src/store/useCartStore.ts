import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CartItemsMap } from '../types/shop';

export const CART_STORAGE_KEY = 'mini-shop-cart';

export function sanitizeCartItems(raw: unknown): CartItemsMap {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return {};
  }

  const sanitized: CartItemsMap = {};
  for (const [key, value] of Object.entries(raw)) {
    const productId = Number(key);
    if (
      Number.isInteger(productId) &&
      productId > 0 &&
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value > 0
    ) {
      sanitized[productId] = value;
    }
  }
  return sanitized;
}

function createSafeStorage() {
  return {
    getItem: (name: string): string | null => {
      try {
        return globalThis.localStorage.getItem(name);
      } catch {
        return null;
      }
    },
    setItem: (name: string, value: string): void => {
      try {
        globalThis.localStorage.setItem(name, value);
      } catch {
        // Ignore storage quota or restricted context errors safely.
      }
    },
    removeItem: (name: string): void => {
      try {
        globalThis.localStorage.removeItem(name);
      } catch {
        // Ignore restricted context errors safely.
      }
    },
  };
}

export interface CartState {
  items: CartItemsMap;
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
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
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(createSafeStorage),
      partialize: (state) => ({ items: state.items }),
      merge: (persistedState, currentState) => {
        const persistedRecord =
          typeof persistedState === 'object' && persistedState !== null
            ? (persistedState as { items?: unknown })
            : undefined;
        return {
          ...currentState,
          items: sanitizeCartItems(persistedRecord?.items),
        };
      },
    },
  ),
);
