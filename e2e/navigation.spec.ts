import { expect, test } from '@playwright/test';

test.describe('Navigation persistence', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('keeps cart state across Catalog and Cart views', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Walnut Monitor Stand to cart' }).click();
    await expect(page.getByTestId('header-cart-count')).toHaveText('1');

    await page.getByRole('button', { name: 'Cart', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
    await expect(page.getByTestId('cart-item-count')).toHaveText('1');
    await expect(page.getByTestId('cart-total-quantity')).toHaveText('1');
    await expect(page.getByTestId('cart-total-price')).toHaveText('$145.00');

    await page.getByRole('button', { name: 'Increase quantity of Walnut Monitor Stand' }).click();
    await expect(page.getByTestId('cart-total-price')).toHaveText('$290.00');

    await page.getByRole('button', { name: 'Catalog' }).click();
    await expect(page.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
    await expect(page.getByTestId('header-cart-count')).toHaveText('2');
  });
});
