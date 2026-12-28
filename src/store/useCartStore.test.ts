import {
  formatCurrency,
  selectCartItemCount,
  selectCartLines,
  selectCartTotalPrice,
  selectCartTotalQuantity,
  selectItemQuantity,
} from './cartSelectors';
import { CART_STORAGE_KEY, sanitizeCartItems, useCartStore } from './useCartStore';
import type { Product } from '../types/shop';

const sampleProducts: Product[] = [
  {
    id: 1,
    title: 'Ceramic Pour-Over Dripper',
    category: 'Kitchen',
    price: 48,
    description: 'Stoneware cone',
    imageKey: 'ceramic-dripper',
    material: 'Stoneware',
  },
  {
    id: 2,
    title: 'Brushed Steel Desk Lamp',
    category: 'Lighting',
    price: 129,
    description: 'Arch lamp',
    imageKey: 'desk-lamp',
    material: 'Steel',
  },
];

describe('useCartStore and selectors', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: {} });
  });

  it('starts empty', () => {
    expect(useCartStore.getState().items).toEqual({});
    expect(selectCartItemCount(useCartStore.getState().items)).toBe(0);
    expect(selectCartTotalQuantity(useCartStore.getState().items)).toBe(0);
    expect(selectCartTotalPrice(useCartStore.getState().items, sampleProducts)).toBe(0);
  });

  it('adds items immutably and ignores invalid ids', () => {
    const initial = useCartStore.getState().items;
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    useCartStore.getState().addItem(0);
    useCartStore.getState().addItem(-3);
    useCartStore.getState().addItem(1.5);

    const updated = useCartStore.getState().items;
    expect(initial).toEqual({});
    expect(updated).not.toBe(initial);
    expect(updated).toEqual({ 1: 2, 2: 1 });
  });

  it('removes an item and keeps state unchanged when missing', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    useCartStore.getState().removeItem(1);

    const afterRemove = useCartStore.getState().items;
    expect(afterRemove).toEqual({ 2: 1 });

    useCartStore.getState().removeItem(999);
    expect(useCartStore.getState().items).toBe(afterRemove);
  });

  it('updates quantity, floors decimals, removes on <= 0, and ignores invalid inputs', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().updateQuantity(1, 3.8);
    expect(useCartStore.getState().items).toEqual({ 1: 3 });

    const beforeNoop = useCartStore.getState().items;
    useCartStore.getState().updateQuantity(1, 3);
    useCartStore.getState().updateQuantity(0, 2);
    useCartStore.getState().updateQuantity(1, Number.NaN);
    expect(useCartStore.getState().items).toBe(beforeNoop);

    useCartStore.getState().updateQuantity(1, 0);
    expect(useCartStore.getState().items).toEqual({});

    const emptyRef = useCartStore.getState().items;
    useCartStore.getState().updateQuantity(99, 0);
    expect(useCartStore.getState().items).toBe(emptyRef);
  });

  it('clears the cart and persists updates to localStorage', () => {
    useCartStore.getState().addItem(1);
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    expect(saved).not.toBeNull();
    expect(JSON.parse(saved ?? '{}').state.items).toEqual({ 1: 1 });

    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toEqual({});
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}').state.items).toEqual({});
  });

  it('sanitizes persisted cart payloads safely', () => {
    expect(sanitizeCartItems(null)).toEqual({});
    expect(sanitizeCartItems([])).toEqual({});
    expect(sanitizeCartItems('bad')).toEqual({});
    expect(
      sanitizeCartItems({
        '1': 2,
        '2': 0,
        '3': -1,
        '4': 1.5,
        '5': '2',
        abc: 3,
      }),
    ).toEqual({ 1: 2 });
  });

  it('rehydrates safely from valid and corrupted localStorage data', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { items: { 1: 2, 2: -4, bad: 1 } }, version: 0 }),
    );
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({ 1: 2 });

    localStorage.setItem(CART_STORAGE_KEY, '{invalid-json');
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual({ 1: 2 });
  });

  it('derives counts, quantities, lines, totals, and currency formatting', () => {
    const items = { 1: 2, 2: 1, 999: 4 };
    expect(selectItemQuantity(items, 1)).toBe(2);
    expect(selectItemQuantity(items, 4)).toBe(0);
    expect(selectCartItemCount(items)).toBe(3);
    expect(selectCartTotalQuantity(items)).toBe(7);

    const lines = selectCartLines(items, sampleProducts);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toEqual({
      product: sampleProducts[0],
      quantity: 2,
      lineTotal: 96,
    });
    expect(selectCartTotalPrice(items, sampleProducts)).toBe(225);
    expect(formatCurrency(225)).toBe('$225.00');
  });
});
