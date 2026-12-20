import { expect, test } from '@playwright/test';
import { mockRickAndMortyApi } from './helpers/mockApi.ts';

test('navigates to About page and displays 404 for unknown routes', async ({ page }) => {
  await mockRickAndMortyApi(page);

  await page.goto('/characters?page=1');
  await page.getByRole('banner').getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: 'About Character Catalog' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'vicadin' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'RS School React Course' })).toBeVisible();

  await page.goto('/some/unknown/route');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByText('404')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeHidden();

  await page.getByRole('link', { name: 'Back to catalog' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});
