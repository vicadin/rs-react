/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import { useState } from 'react';
import { CartFlyout } from './components/CartFlyout';
import { CartPage } from './components/CartPage';
import { Header } from './components/Header';
import { ProductList } from './components/ProductList';
import { ThemeProvider } from './context/ThemeContext';
import type { AppView } from './types/shop';

export function App() {
  const [activeView, setActiveView] = useState<AppView>('catalog');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    setIsCartOpen(false);
  };

  return (
    <ThemeProvider>
      <div className="app-shell">
        <Header
          activeView={activeView}
          onNavigate={handleNavigate}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <main className="main-content">
          {activeView === 'catalog' && <ProductList />}
          {activeView === 'cart' && (
            <CartPage onContinueShopping={() => handleNavigate('catalog')} />
          )}
        </main>

        <CartFlyout
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onViewFullCart={() => handleNavigate('cart')}
        />

        <footer className="site-footer">
          <div className="container footer-inner">
            <span>Mini-Shop · Everyday goods catalog</span>
            <span>Cart saved locally in your browser</span>
          </div>
        </footer>
      </div>
    </ThemeProvider>
  );
}
