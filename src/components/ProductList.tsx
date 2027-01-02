import { useProductsStore } from '../store/useProductsStore';
import type { FilterCategory } from '../types/shop';
import { ProductCard } from './ProductCard';

const filterCategories: ReadonlyArray<FilterCategory> = [
  'All',
  'Kitchen',
  'Lighting',
  'Carry',
  'Desk',
  'Drinkware',
  'Home',
];

export function ProductList() {
  const products = useProductsStore((state) => state.products);
  const selectedCategory = useProductsStore((state) => state.selectedCategory);
  const setSelectedCategory = useProductsStore((state) => state.setSelectedCategory);

  const visibleProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((product) => product.category === selectedCategory);

  return (
    <section className="container" aria-labelledby="catalog-heading">
      <div className="catalog-header">
        <div className="hero-copy">
          <p className="hero-kicker">Everyday objects · Small-batch catalog</p>
          <h1 id="catalog-heading" className="hero-title">
            Mini-Shop Essentials
          </h1>
          <p className="hero-subtitle">
            Tactile household and workspace goods selected for durable materials, calm proportions,
            and daily utility.
          </p>
        </div>

        <div className="filter-bar">
          <fieldset className="filter-tabs" aria-label="Filter products by category">
            {filterCategories.map((category) => (
              <button
                key={category}
                type="button"
                className="filter-tab"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </fieldset>

          <p className="catalog-count mono-num">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'object' : 'objects'}
          </p>
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-state-title">No products in this category</h2>
          <p className="empty-state-text">Choose another category to view the available catalog.</p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setSelectedCategory('All')}
          >
            Show all products
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
