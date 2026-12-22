import { test, expect, type Page } from '@playwright/test';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com/api/location/1' },
  location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  url: 'https://rickandmortyapi.com/api/character/1',
};

const morty = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'unknown', url: '' },
  location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  url: 'https://rickandmortyapi.com/api/character/2',
};

const summer = {
  id: 3,
  name: 'Summer Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Female',
  origin: {
    name: 'Earth (Replacement Dimension)',
    url: 'https://rickandmortyapi.com/api/location/20',
  },
  location: {
    name: 'Earth (Replacement Dimension)',
    url: 'https://rickandmortyapi.com/api/location/20',
  },
  image: 'https://rickandmortyapi.com/api/character/avatar/3.jpeg',
  url: 'https://rickandmortyapi.com/api/character/3',
};

const beth = {
  id: 4,
  name: 'Beth Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Female',
  origin: {
    name: 'Earth (Replacement Dimension)',
    url: 'https://rickandmortyapi.com/api/location/20',
  },
  location: {
    name: 'Earth (Replacement Dimension)',
    url: 'https://rickandmortyapi.com/api/location/20',
  },
  image: 'https://rickandmortyapi.com/api/character/avatar/4.jpeg',
  url: 'https://rickandmortyapi.com/api/character/4',
};

async function mockCharactersApi(page: Page) {
  await page.route('https://rickandmortyapi.com/api/character**', async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/character') {
      const searchPage = url.searchParams.get('page') ?? '1';
      const name = url.searchParams.get('name');

      if (name === 'Summer') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            info: {
              count: 1,
              pages: 1,
              next: null,
              prev: null,
            },
            results: [summer],
          }),
        });
        return;
      }

      if (name === 'NonExistentCharacter') {
        await route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: '{}',
        });
        return;
      }

      if (searchPage === '1') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            info: {
              count: 4,
              pages: 2,
              next: 'https://rickandmortyapi.com/api/character?page=2',
              prev: null,
            },
            results: [rick, morty],
          }),
        });
        return;
      }

      if (searchPage === '2') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            info: {
              count: 4,
              pages: 2,
              next: null,
              prev: 'https://rickandmortyapi.com/api/character?page=1',
            },
            results: [summer, beth],
          }),
        });
        return;
      }
    }

    if (url.pathname === '/api/character/1') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(rick),
      });
      return;
    }

    await route.fulfill({
      status: 404,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Character not found' }),
    });
  });
}

test.describe('Каталог персонажей, пользовательские сценарии', () => {
  test.beforeEach(async ({ page }) => await mockCharactersApi(page));

  test('листает список персонажей вперед и назад, проверка кнопок на disabled', async ({
    page,
  }) => {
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
});
