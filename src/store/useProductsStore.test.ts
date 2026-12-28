import { useProductsStore } from './useProductsStore';
import type { Product } from '../types/shop';

const customProducts: Product[] = [
  {
    id: 10,
    title: 'Test Mug',
    category: 'Drinkware',
    price: 22,
    description: 'Simple mug',
    imageKey: 'matte-tumbler',
    material: 'Ceramic',
  },
];

describe('useProductsStore', () => {
  beforeEach(() => {
    useProductsStore.getState().reset();
  });

  it('loads default catalog products on init', () => {
    const state = useProductsStore.getState();
    expect(state.products.length).toBeGreaterThanOrEqual(6);
    expect(state.selectedCategory).toBe('All');
    expect(state.status).toBe('success');
    expect(state.error).toBeNull();
  });

  it('filters by selected category and resets cleanly', () => {
    useProductsStore.getState().setSelectedCategory('Lighting');
    expect(useProductsStore.getState().selectedCategory).toBe('Lighting');

    useProductsStore.getState().loadProducts(customProducts);
    expect(useProductsStore.getState().products).toEqual(customProducts);

    useProductsStore.getState().reset();
    expect(useProductsStore.getState().selectedCategory).toBe('All');
    expect(useProductsStore.getState().products.length).toBeGreaterThanOrEqual(6);
  });
});
