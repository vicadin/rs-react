import { expect, test } from '@playwright/test';
import { mockRickAndMortyApi } from './helpers/mockApi.ts';

test('searches characters, reflects query in URL, resets to page 1, and restores on reload', async ({
  page,
}) => {
  await mockRickAndMortyApi(page);

  await page.goto('/characters?page=2');
  await expect(page.getByText('Summer Smith')).toBeVisible();

  const searchInput = page.getByRole('searchbox', { name: 'Search characters by name' });
  await searchInput.fill('rick');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByText('Summer Smith')).toBeHidden();

  await page.reload();
  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(searchInput).toHaveValue('rick');
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Morty Smith')).toBeVisible();
});
