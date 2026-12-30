import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { NotFound } from './NotFound';

describe('NotFound', () => {
  it('выдает сообщение 404 и при переходе по ссылке возвращает пользователя в каталог', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        { path: '/', element: <div>Catalog home</div> },
        { path: '*', Component: NotFound },
      ],
      { initialEntries: ['/unknown-route'] },
    );

    render(<RouterProvider router={router} />);

    expect(screen.getByRole('heading', { name: 'Error 404' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The page was not found' })).toBeInTheDocument();

    const homeLink = screen.getByRole('link', {
      name: /return to the “list of characters” page/iu,
    });
    expect(homeLink).toHaveAttribute('href', '/');

    await user.click(homeLink);

    expect(await screen.findByText('Catalog home')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });
});
