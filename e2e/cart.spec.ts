import { expect, test } from '@playwright/test';

test.describe('Cart journeys', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('shows empty cart state before adding products', async ({ page }) => {
    await page.getByRole('button', { name: /Open cart summary/iu }).click();
    const dialog = page.getByRole('dialog', { name: 'Cart Summary' });

    await expect(dialog.getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();
    await expect(dialog.getByTestId('flyout-total-quantity')).toHaveText('0');
    await expect(dialog.getByTestId('flyout-total-price')).toHaveText('$0.00');
  });

  test('adds a product, changes quantity, removes item, and persists across reload', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Add Ceramic Pour-Over Dripper to cart' }).click();
    await page
      .getByRole('button', { name: 'Increase quantity of Ceramic Pour-Over Dripper' })
      .click();
    await page.getByRole('button', { name: 'Add Brushed Steel Desk Lamp to cart' }).click();

    await expect(page.getByTestId('header-cart-count')).toHaveText('3');

    await page.reload();
    await expect(page.getByTestId('header-cart-count')).toHaveText('3');

    await page.getByRole('button', { name: /Open cart summary/iu }).click();
    const dialog = page.getByRole('dialog', { name: 'Cart Summary' });
    await expect(dialog.getByTestId('flyout-item-count')).toHaveText('2');
    await expect(dialog.getByTestId('flyout-total-quantity')).toHaveText('3');
    await expect(dialog.getByTestId('flyout-total-price')).toHaveText('$225.00');

    await dialog.getByRole('button', { name: 'Remove Brushed Steel Desk Lamp from cart' }).click();
    await expect(dialog.getByTestId('flyout-item-count')).toHaveText('1');
    await expect(dialog.getByTestId('flyout-total-quantity')).toHaveText('2');
    await expect(dialog.getByTestId('flyout-total-price')).toHaveText('$96.00');

    await page.reload();
    await expect(page.getByTestId('header-cart-count')).toHaveText('2');
  });
});
