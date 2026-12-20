import { expect, test } from '@playwright/test';
import { mockRickAndMortyApi } from './helpers/mockApi.ts';

test('paginates the character catalog and keeps the URL synchronized', async ({ page }) => {
  await mockRickAndMortyApi(page);

  await page.goto('/');
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Character details' })).toBeHidden();

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Summer Smith')).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Beth Smith')).toBeVisible();

  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Morty Smith')).toBeVisible();
});
