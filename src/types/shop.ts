export type ProductCategory = 'Kitchen' | 'Lighting' | 'Carry' | 'Desk' | 'Drinkware' | 'Home';

export type FilterCategory = 'All' | ProductCategory;

export type AppView = 'catalog' | 'about' | 'cart';

export type Theme = 'light' | 'dark';

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Product {
  id: number;
  title: string;
  category: ProductCategory;
  price: number;
  description: string;
  imageKey: string;
  material: string;
}

export type CartItemsMap = Record<number, number>;

export interface CartLine {
  product: Product;
  quantity: number;
  lineTotal: number;
}
