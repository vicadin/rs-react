import { useEffect } from 'react';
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

export interface CartFlyoutProps {
  isOpen: boolean;
  onClose: () => void;
  onViewFullCart: () => void;
}

export function CartFlyout({ isOpen, onClose, onViewFullCart }: CartFlyoutProps) {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const products = useProductsStore((state) => state.products);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const lines = selectCartLines(items, products);
  const itemCount = selectCartItemCount(items);
  const totalQuantity = selectCartTotalQuantity(items);
  const totalPrice = selectCartTotalPrice(items, products);

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <dialog open className="drawer-panel" aria-modal="true" aria-labelledby="flyout-title">
        <div className="drawer-header">
          <h2 id="flyout-title" className="drawer-title">
            Cart Summary
          </h2>
          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
            aria-label="Close cart summary"
          >
            Close
          </button>
        </div>

        <div className="drawer-body">
          {lines.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-state-title">Your cart is empty</h3>
              <p className="empty-state-text">
                Add objects from the catalog to review quantities and order totals here.
              </p>
              <button type="button" className="primary-button" onClick={onClose}>
                Browse catalog
              </button>
            </div>
          ) : (
            <ul className="cart-line-list">
              {lines.map(({ product, quantity, lineTotal }) => {
                const imageSrc = getProductImage(product.imageKey);
                return (
                  <li key={product.id} className="cart-line">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={product.title}
                        className="cart-thumb"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="cart-thumb" />
                    )}

                    <div className="cart-line-info">
                      <div className="cart-line-top">
                        <div>
                          <h3 className="cart-line-title">{product.title}</h3>
                          <p className="cart-line-meta mono-num">
                            {formatCurrency(product.price)} each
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
                            aria-label={`Decrease quantity of ${product.title} in summary`}
                          >
                            −
                          </button>
                          <span className="qty-value">{quantity}</span>
                          <button
                            type="button"
                            className="qty-button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.title} in summary`}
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
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="drawer-footer">
          <dl className="summary-rows">
            <div className="summary-row">
              <dt>Items</dt>
              <dd className="mono-num" data-testid="flyout-item-count">
                {itemCount}
              </dd>
            </div>
            <div className="summary-row">
              <dt>Total quantity</dt>
              <dd className="mono-num" data-testid="flyout-total-quantity">
                {totalQuantity}
              </dd>
            </div>
            <div className="summary-row summary-row-total">
              <dt>Total price</dt>
              <dd className="mono-num" data-testid="flyout-total-price">
                {formatCurrency(totalPrice)}
              </dd>
            </div>
          </dl>

          <div className="drawer-actions">
            {lines.length > 0 && (
              <button type="button" className="secondary-button" onClick={clearCart}>
                Clear cart
              </button>
            )}
            <button type="button" className="primary-button" onClick={onViewFullCart}>
              Open full cart
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
