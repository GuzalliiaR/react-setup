import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './router';
import type { Character, Characters } from './types/character';

const rick: Character = {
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

const morty: Character = {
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

const page1Response: Characters = {
  info: {
    count: 40,
    pages: 2,
    next: 'https://rickandmortyapi.com/api/character?page=2',
    prev: null,
  },
  results: [rick, morty],
};

const mockFetchByUrl = (overrides?: Record<string, Response | (() => Response)>) => {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

    if (overrides && url in overrides) {
      const entry = overrides[url];
      return Promise.resolve(typeof entry === 'function' ? entry() : entry);
    }

    if (url === 'https://rickandmortyapi.com/api/character/1') {
      return Promise.resolve(new Response(JSON.stringify(rick), { status: 200 }));
    }

    if (url.startsWith('https://rickandmortyapi.com/api/character?')) {
      return Promise.resolve(new Response(JSON.stringify(page1Response), { status: 200 }));
    }

    return Promise.resolve(new Response(null, { status: 404 }));
  });
};

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App routes integration', () => {
  it('перенаправляет «/» на «/?page=1» и загружает список персонажей', async () => {
    mockFetchByUrl();
    const router = createMemoryRouter(routes, { initialEntries: ['/'] });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Morty Smith' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toBe('?page=1');
  });

  it('При открытии ItemDetail виден список персонажей, параметры search/page не меняются', async () => {
    const user = userEvent.setup();
    mockFetchByUrl();
    const router = createMemoryRouter(routes, { initialEntries: ['/?page=1&search=Rick'] });

    render(<RouterProvider router={router} />);

    const rickLink = await screen.findByRole('link', { name: 'Rick Sanchez' });
    await user.click(rickLink);

    expect(await screen.findByText('Name: Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Morty Smith' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/character/1');
    expect(router.state.location.search).toBe('?page=1&search=Rick');

    await user.click(screen.getByRole('button', { name: 'Close detail' }));
    expect(screen.queryByText('Name: Rick Sanchez')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toBe('?page=1&search=Rick');
  });

  it('navigates between Catalog, About, and NotFound routes', async () => {
    const user = userEvent.setup();
    mockFetchByUrl();
    const router = createMemoryRouter(routes, { initialEntries: ['/?page=1'] });

    render(<RouterProvider router={router} />);

    await screen.findByRole('link', { name: 'Rick Sanchez' });

    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(
      await screen.findByRole('heading', { name: /information about the author/iu }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'List of Characters' }));
    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });

  it('отображает страницу NotFound для неизвестных маршрутов', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/non-existent-page'] });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Error 404' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The page was not found' })).toBeInTheDocument();
  });

  it('выдает ошибку RouteError в ItemDetail, если персонаж не найден, при этом список каталогов не пропадает', async () => {
    mockFetchByUrl({
      'https://rickandmortyapi.com/api/character/999': new Response(null, { status: 404 }),
    });
    const router = createMemoryRouter(routes, { initialEntries: ['/character/999?page=1'] });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Error 404' })).toBeInTheDocument();
    expect(screen.getByText('The character was not found.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});
