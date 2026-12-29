import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { RouteError } from './RouteError';

describe('RouteError - Response', () => {
  it('отображает статус и сообщение об ошибке в случае выброса Response', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          loader: () => {
            throw new Response('The character was not found.', { status: 404 });
          },
          Component: () => null,
          ErrorBoundary: RouteError,
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);
    expect(await screen.findByRole('heading', { name: 'Error 404' })).toBeInTheDocument();
    expect(screen.getByText('The character was not found.')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /return to the list of characters/iu }),
    ).toHaveAttribute('href', '/');
  });

  it('отображает statusText при выбросе Response, когда error.data не строка', () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          loader: () => {
            throw new Response(JSON.stringify({ detail: 'Not found' }), {
              status: 404,
              statusText: 'Not Found',
              headers: { 'Content-Type': 'application/json' },
            });
          },
          Component: () => null,
          ErrorBoundary: RouteError,
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);

    return screen.findByRole('heading', { name: 'Error 404' }).then(() => {
      expect(screen.getByText('Not Found')).toBeInTheDocument();
    });
  });
});

const ErrorThrower = (): null => {
  throw new Error('Network failure');
};

const StringThrower = (): null => {
  throw 'unexpected failure';
};

describe('RouteError - Error', () => {
  it('выводит общий заголовок и сообщение при выброси ошибки Error', () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          Component: ErrorThrower,
          ErrorBoundary: RouteError,
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText('Network failure')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /return to the list of characters/iu }),
    ).toHaveAttribute('href', '/');
  });

  it('выведет ошибку "Unknown error", если выброшенная ошибки не Response и не Error', () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          Component: StringThrower,
          ErrorBoundary: RouteError,
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText('Unknown error')).toBeInTheDocument();
  });
});
