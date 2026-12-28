import { useTheme } from '../context/ThemeContext';
import { selectCartTotalQuantity } from '../store/cartSelectors';
import { useCartStore } from '../store/useCartStore';
import type { AppView } from '../types/shop';

export interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenCart: () => void;
}

const navItems: ReadonlyArray<{ view: AppView; label: string }> = [
  { view: 'catalog', label: 'Catalog' },
  { view: 'about', label: 'About' },
  { view: 'cart', label: 'Cart' },
];

export function Header({ activeView, onNavigate, onOpenCart }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const totalQuantity = useCartStore((state) => selectCartTotalQuantity(state.items));

  const nextThemeLabel = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button type="button" className="brand-button" onClick={() => onNavigate('catalog')}>
          Mini-Shop
        </button>

        <nav className="primary-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.view}
              type="button"
              className="nav-link"
              aria-current={activeView === item.view ? 'page' : undefined}
              onClick={() => onNavigate(item.view)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label={nextThemeLabel}
            aria-pressed={theme === 'dark'}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {theme === 'light' ? (
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
              ) : (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </>
              )}
            </svg>
            <span className="theme-label">{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>

          <button
            type="button"
            className="cart-trigger"
            onClick={onOpenCart}
            aria-label={`Open cart summary, ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'}`}
          >
            <span>Bag</span>
            <span className="mono-num" data-testid="header-cart-count">
              {totalQuantity}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
