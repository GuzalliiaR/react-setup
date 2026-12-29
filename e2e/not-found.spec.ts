import { test, expect } from '@playwright/test';
import { mockCharactersApi } from './mocks/charactersAPI';

test.beforeEach(async ({ page }) => await mockCharactersApi(page));

test('показывает страницу 404 с сообщением о неизвестном маршруте и ошибкой при отсутствии персонажа', async ({
  page,
}) => {
  await page.goto('/unknown-page');

  await expect(page.getByRole('heading', { name: 'Error 404' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The page was not found' })).toBeVisible();

  await page.getByRole('link', { name: /return to the “list of characters” page/iu }).click();

  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();

  await page.goto('/character/999?page=1');

  await expect(page.getByRole('heading', { name: 'Error 404' })).toBeVisible();
  await expect(page.getByText('The character was not found.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});
