import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from './context/ThemeContext';
import { createRoutes } from './router';
import { setupStore, type RootState } from './store/store';
import type { Product } from './types/product';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 50,
    description: 'Bag description',
    category: 'bags',
    image: 'https://example.com',
  },
];

function renderRoute(initialEntry: string, preloadedState?: Partial<RootState>) {
  const testStore = setupStore(preloadedState);
  const testRouter = createMemoryRouter(createRoutes(testStore), {
    initialEntries: [initialEntry],
  });

  render(
    <Provider store={testStore}>
      <ThemeProvider>
        <RouterProvider router={testRouter} />
      </ThemeProvider>
    </Provider>,
  );

  return { testStore, testRouter };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('router catalog loader', () => {
  it('loads products via API when store is empty and saves them into store', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(mockProducts), { status: 200 }));

    const { testStore } = renderRoute('/catalog');

    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(testStore.getState().products.items).toEqual(mockProducts);
  });

  it('skips API request when products are already in store', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    renderRoute('/catalog', { products: { items: mockProducts } });

    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('router error and fallback routes', () => {
  it('renders route error response when catalog loader fails with 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 404 }));
    renderRoute('/catalog');

    expect(await screen.findByRole('heading', { name: 'Error 404' })).toBeInTheDocument();
    expect(screen.getByText('No products found.')).toBeInTheDocument();
  });

  it('renders fallback error when catalog loader fails with 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 500 }));
    renderRoute('/catalog');

    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Error HTTP: 500')).toBeInTheDocument();
  });

  it('renders NotFound for unknown routes', async () => {
    renderRoute('/unknown-page');

    expect(
      await screen.findByRole('heading', { name: 'The page was not found' }),
    ).toBeInTheDocument();
  });
});
