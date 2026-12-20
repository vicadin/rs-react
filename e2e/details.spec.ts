import { expect, test } from '@playwright/test';
import { mockRickAndMortyApi } from './helpers/mockApi.ts';

test('opens and closes a character detail view while preserving page and search', async ({
  page,
}) => {
  await mockRickAndMortyApi(page, 250);

  await page.goto('/characters?page=2');
  await expect(page.getByText('Summer Smith')).toBeVisible();

  await page.getByRole('link', { name: /Summer Smith/iu }).click();
  await expect(page).toHaveURL(/\/characters\/3\?page=2$/u);

  const detailPanel = page.getByRole('complementary', { name: 'Character details' });
  await expect(detailPanel.getByText('Loading character details...')).toBeVisible();
  await expect(detailPanel.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/characters\/3\?page=2$/u);
  await expect(detailPanel.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();

  await detailPanel.getByRole('link', { name: 'Close character details' }).click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(detailPanel).toBeHidden();
});
