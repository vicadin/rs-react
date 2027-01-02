import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { useCartStore } from './store/useCartStore';
import { useProductsStore } from './store/useProductsStore';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see docs/TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});

describe('Mini-Shop App', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    useCartStore.setState({ items: {} });
    useProductsStore.getState().reset();
  });

  it('renders the catalog heading and products', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ceramic Pour-Over Dripper' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Brushed Steel Desk Lamp' })).toBeInTheDocument();
  });

  it('filters products by category', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Lighting' }));
    expect(screen.getByRole('heading', { name: 'Brushed Steel Desk Lamp' })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Ceramic Pour-Over Dripper' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByRole('heading', { name: 'Ceramic Pour-Over Dripper' })).toBeInTheDocument();
  });

  it('adds products, updates quantities, and syncs the cart flyout summary', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Add Ceramic Pour-Over Dripper to cart' }));
    await user.click(
      screen.getByRole('button', { name: 'Increase quantity of Ceramic Pour-Over Dripper' }),
    );
    await user.click(screen.getByRole('button', { name: 'Add Brushed Steel Desk Lamp to cart' }));

    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('3');

    await user.click(screen.getByRole('button', { name: /Open cart summary/iu }));
    const dialog = screen.getByRole('dialog', { name: 'Cart Summary' });

    expect(within(dialog).getByTestId('flyout-item-count')).toHaveTextContent('2');
    expect(within(dialog).getByTestId('flyout-total-quantity')).toHaveTextContent('3');
    expect(within(dialog).getByTestId('flyout-total-price')).toHaveTextContent('$225.00');

    await user.click(
      within(dialog).getByRole('button', {
        name: 'Decrease quantity of Ceramic Pour-Over Dripper in summary',
      }),
    );
    expect(within(dialog).getByTestId('flyout-total-quantity')).toHaveTextContent('2');
    expect(within(dialog).getByTestId('flyout-total-price')).toHaveTextContent('$177.00');

    await user.click(
      within(dialog).getByRole('button', { name: 'Remove Brushed Steel Desk Lamp from cart' }),
    );
    expect(within(dialog).getByTestId('flyout-item-count')).toHaveTextContent('1');
    expect(within(dialog).getByTestId('flyout-total-price')).toHaveTextContent('$48.00');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Cart Summary' })).not.toBeInTheDocument();
  });

  it('persists cart across navigation between Catalog and Cart views', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Add Walnut Monitor Stand to cart' }));
    await user.click(screen.getByRole('button', { name: 'Cart' }));
    expect(screen.getByRole('heading', { name: 'Your Cart' })).toBeInTheDocument();
    expect(screen.getByTestId('cart-item-count')).toHaveTextContent('1');
    expect(screen.getByTestId('cart-total-quantity')).toHaveTextContent('1');
    expect(screen.getByTestId('cart-total-price')).toHaveTextContent('$145.00');

    await user.click(
      screen.getByRole('button', { name: 'Increase quantity of Walnut Monitor Stand' }),
    );
    expect(screen.getByTestId('cart-total-price')).toHaveTextContent('$290.00');

    await user.click(screen.getByRole('button', { name: 'Catalog' }));
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
    expect(screen.getByTestId('header-cart-count')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Cart' }));
    await user.click(screen.getByRole('button', { name: 'Clear cart' }));
    expect(screen.getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continue shopping' }));
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });

  it('toggles between light and dark theme via header button', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.dataset.theme).toBe('light');
    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
    expect(document.documentElement.dataset.theme).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('opens empty cart flyout and navigates to full cart', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Open cart summary/iu }));
    const dialog = screen.getByRole('dialog', { name: 'Cart Summary' });
    expect(within(dialog).getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Open full cart' }));
    expect(screen.getByRole('heading', { name: 'Your Cart' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Cart Summary' })).not.toBeInTheDocument();
  });
});
