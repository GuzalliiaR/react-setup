import { test, expect } from '@playwright/test';
import { mockCharactersApi } from './mocks/charactersAPI';

test.beforeEach(async ({ page }) => await mockCharactersApi(page));

test('поиск персонажей работает и есть обработка пустых результатов', async ({ page }) => {
  await page.goto('/?page=2');
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Beth Smith' })).toBeVisible();

  const searchInput = page.getByRole('textbox', { name: 'Search input' });
  await searchInput.fill('Summer');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL('/?page=1&search=Summer');
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Beth Smith' })).toBeHidden();

  await searchInput.fill('NonExistentCharacter');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL('/?page=1&search=NonExistentCharacter');
  await expect(page.getByText('No characters found')).toBeVisible();
});
