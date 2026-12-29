import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, type LoaderFunctionArgs } from 'react-router';
import { SearchInput } from './SearchInput';

describe('SearchInput', () => {
  it('инициализирует входные данные из параметра поиска URL и запускает loader с обрезанным запросом при отправке', async () => {
    const user = userEvent.setup();
    const loaderSpy = vi.fn(({ request }: LoaderFunctionArgs) => {
      const url = new URL(request.url);
      return {
        page: url.searchParams.get('page'),
        search: url.searchParams.get('search'),
      };
    });

    const router = createMemoryRouter(
      [
        {
          path: '/',
          loader: loaderSpy,
          element: <SearchInput />,
        },
      ],
      { initialEntries: ['/?page=3&search=morty'] },
    );

    render(<RouterProvider router={router} />);

    const input = await screen.findByRole('textbox', { name: 'Search input' });
    expect(input).toHaveValue('morty');

    await user.clear(input);
    await user.type(input, '  Rick  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(router.state.location.search).toBe('?page=1&search=Rick');
    expect(loaderSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        request: expect.objectContaining({
          url: expect.stringContaining('/?page=1&search=Rick'),
        }),
      }),
    );
  });
});

describe('SearchInput', () => {
  it('удаляет параметр search и сбрасывает page до 1 при отправке пробела или пустого ввода', async () => {
    const user = userEvent.setup();
    const loaderSpy = vi.fn(() => null);

    const router = createMemoryRouter(
      [
        {
          path: '/',
          loader: loaderSpy,
          element: <SearchInput />,
        },
      ],
      { initialEntries: ['/?page=4&search=summer'] },
    );

    render(<RouterProvider router={router} />);

    const input = await screen.findByRole('textbox', { name: 'Search input' });
    await user.clear(input);
    await user.type(input, '   ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(router.state.location.search).toBe('?page=1');
    expect(loaderSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        request: expect.objectContaining({
          url: expect.stringContaining('/?page=1'),
        }),
      }),
    );
  });
});
