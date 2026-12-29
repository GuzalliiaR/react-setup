import { type Page } from '@playwright/test';
import { rick, morty, summer, beth } from '../fixtures/character';

export const mockCharactersApi = async (page: Page) => {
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
};
