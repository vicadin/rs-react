import type { CartItemsMap, CartLine, Product } from '../types/shop';

export function selectItemQuantity(items: CartItemsMap, productId: number): number {
  return items[productId] ?? 0;
}

export function selectCartItemCount(items: CartItemsMap): number {
  return Object.keys(items).length;
}

export function selectCartTotalQuantity(items: CartItemsMap): number {
  let total = 0;
  for (const qty of Object.values(items)) {
    total += qty;
  }
  return total;
}

export function selectCartLines(items: CartItemsMap, products: Product[]): CartLine[] {
  const productById = new Map<number, Product>();
  for (const product of products) {
    productById.set(product.id, product);
  }

  const lines: CartLine[] = [];
  for (const [key, quantity] of Object.entries(items)) {
    const productId = Number(key);
    const product = productById.get(productId);
    if (product && quantity > 0) {
      lines.push({
        product,
        quantity,
        lineTotal: product.price * quantity,
      });
    }
  }
  return lines;
}

export function selectCartTotalPrice(items: CartItemsMap, products: Product[]): number {
  let total = 0;
  for (const line of selectCartLines(items, products)) {
    total += line.lineTotal;
  }
  return total;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
