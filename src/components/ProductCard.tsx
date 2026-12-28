import { memo, useState } from 'react';
import { getProductImage } from '../data/productImages';
import { formatCurrency, selectItemQuantity } from '../store/cartSelectors';
import { useCartStore } from '../store/useCartStore';
import type { Product } from '../types/shop';

export interface ProductCardProps {
  product: Product;
}

function ProductCardComponent({ product }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const quantity = useCartStore((state) => selectItemQuantity(state.items, product.id));
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const imageSrc = getProductImage(product.imageKey);

  return (
    <article className="product-card" aria-label={product.title}>
      <div className="product-image-wrap">
        {imageSrc && !imageFailed ? (
          <img
            src={imageSrc}
            alt={product.title}
            className="product-image"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="product-image-fallback">{product.title}</div>
        )}
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.material}</span>
        </div>

        <h2 className="product-title">{product.title}</h2>
        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <span className="product-price">{formatCurrency(product.price)}</span>

          {quantity === 0 ? (
            <button
              type="button"
              className="primary-button"
              onClick={() => addItem(product.id)}
              aria-label={`Add ${product.title} to cart`}
            >
              Add to cart
            </button>
          ) : (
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
          )}
        </div>
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardComponent);
