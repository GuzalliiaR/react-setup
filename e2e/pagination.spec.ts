import { test, expect } from '@playwright/test';
import { mockCharactersApi } from './mocks/charactersAPI';

test.beforeEach(async ({ page }) => await mockCharactersApi(page));

test('листает список персонажей вперед и назад, проверка кнопок на disabled', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back' })).toBeDisabled();

  await page.getByRole('button', { name: 'Forward' }).click();

  await expect(page).toHaveURL('/?page=2');
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Beth Smith' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Forward' })).toBeDisabled();

  await page.getByRole('button', { name: 'Back' }).click();

  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});
