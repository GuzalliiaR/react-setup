import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Pagination } from './Pagination';
import type { CharactersInfo } from '../../../../../../types/character';

const renderPagination = (pageInfo: CharactersInfo, initialUrl = '/?page=2&search=rick') => {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <Pagination pageInfo={pageInfo} />,
      },
    ],
    { initialEntries: [initialUrl] },
  );

  render(<RouterProvider router={router} />);
  return { router };
};

describe('Pagination', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('при count = 0 ничего не отображается', () => {
    renderPagination({ count: 0, pages: 0, next: null, prev: null }, '/?page=1');

    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it('отключает кнопки «Назад» на первой странице и «Вперед» на последней странице', () => {
    renderPagination({ count: 20, pages: 1, next: null, prev: null }, '/?page=1');

    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Forward' })).toBeDisabled();
    expect(screen.getByText((_, el) => el?.textContent === '1 / 1')).toBeInTheDocument();
  });

  it('обновляет в запросе page, сохраняя параметр search при нажатии кнопок «Вперед» и «Назад»', async () => {
    const user = userEvent.setup();
    const { router } = renderPagination(
      {
        count: 60,
        pages: 3,
        next: 'https://rickandmortyapi.com/api/character?page=3',
        prev: 'https://rickandmortyapi.com/api/character?page=1',
      },
      '/?page=2&search=rick',
    );

    await user.click(screen.getByRole('button', { name: 'Forward' }));
    expect(router.state.location.search).toBe('?page=3&search=rick');

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(router.state.location.search).toBe('?page=2&search=rick');
  });
});
