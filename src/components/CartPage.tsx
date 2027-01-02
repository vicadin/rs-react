import { getProductImage } from '../data/productImages';
import {
  formatCurrency,
  selectCartItemCount,
  selectCartLines,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from '../store/cartSelectors';
import { useCartStore } from '../store/useCartStore';
import { useProductsStore } from '../store/useProductsStore';

export interface CartPageProps {
  onContinueShopping: () => void;
}

export function CartPage({ onContinueShopping }: CartPageProps) {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const products = useProductsStore((state) => state.products);

  const lines = selectCartLines(items, products);
  const itemCount = selectCartItemCount(items);
  const totalQuantity = selectCartTotalQuantity(items);
  const totalPrice = selectCartTotalPrice(items, products);

  return (
    <section className="container" aria-labelledby="cart-page-heading">
      <div className="page-header">
        <h1 id="cart-page-heading" className="page-title">
          Your Cart
        </h1>
        <p className="page-subtitle">
          Review selected objects, adjust quantities, or clear your saved bag.
        </p>
      </div>

      {lines.length === 0 ? (
        <div className="cart-page-items empty-state">
          <h2 className="empty-state-title">Your cart is empty</h2>
          <p className="empty-state-text">
            Items added from the catalog persist across navigation and browser reloads.
          </p>
          <button type="button" className="primary-button" onClick={onContinueShopping}>
            Continue shopping
          </button>
        </div>
      ) : (
        <div className="cart-page-grid">
          <div className="cart-page-items">
            {lines.map(({ product, quantity, lineTotal }) => {
              const imageSrc = getProductImage(product.imageKey);
              return (
                <article key={product.id} className="cart-page-line" aria-label={product.title}>
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={product.title}
                      className="cart-page-thumb"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="cart-page-thumb" />
                  )}

                  <div className="cart-line-info">
                    <div className="cart-line-top">
                      <div>
                        <h2 className="cart-line-title">{product.title}</h2>
                        <p className="cart-line-meta">
                          {product.category} · {product.material} · {formatCurrency(product.price)}{' '}
                          each
                        </p>
                      </div>
                      <span className="mono-num">{formatCurrency(lineTotal)}</span>
                    </div>

                    <div className="cart-line-controls">
                      <div className="qty-stepper" aria-label={`Quantity for ${product.title}`}>
                        <button
                          type="button"
                          className="qty-button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease quantity of ${product.title}`}
                        >
                          −
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          type="button"
                          className="qty-button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Increase quantity of ${product.title}`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="text-danger-button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Remove ${product.title} from cart`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="summary-card" aria-label="Order summary">
            <h2 className="summary-card-title">Order Summary</h2>
            <dl className="summary-rows">
              <div className="summary-row">
                <dt>Distinct items</dt>
                <dd className="mono-num" data-testid="cart-item-count">
                  {itemCount}
                </dd>
              </div>
              <div className="summary-row">
                <dt>Total quantity</dt>
                <dd className="mono-num" data-testid="cart-total-quantity">
                  {totalQuantity}
                </dd>
              </div>
              <div className="summary-row summary-row-total">
                <dt>Total price</dt>
                <dd className="mono-num" data-testid="cart-total-price">
                  {formatCurrency(totalPrice)}
                </dd>
              </div>
            </dl>

            <div className="summary-card-actions">
              <button type="button" className="secondary-button" onClick={onContinueShopping}>
                Continue shopping
              </button>
              <button type="button" className="text-danger-button" onClick={clearCart}>
                Clear cart
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
