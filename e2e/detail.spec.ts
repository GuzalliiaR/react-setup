import { test, expect } from '@playwright/test';
import { mockCharactersApi } from './mocks/charactersAPI';

test.beforeEach(async ({ page }) => await mockCharactersApi(page));

test('открывает и закрывает детальную инофрмацию о персонаже, оставляя список персонажей открытым', async ({
  page,
}) => {
  await page.goto('/');

  await page.getByRole('link', { name: 'Rick Sanchez' }).click();

  await expect(page).toHaveURL('/character/1?page=1');
  await expect(page.getByText('Name: Rick Sanchez')).toBeVisible();
  await expect(page.getByText('Status: Alive')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();

  await page.getByRole('button', { name: 'Close detail' }).click();

  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByText('Name: Rick Sanchez')).toBeHidden();
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});
