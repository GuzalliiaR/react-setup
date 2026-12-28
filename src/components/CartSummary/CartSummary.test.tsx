import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { setupStore, type RootState } from '../../store/store';
import CartSummary from './CartSummary';

function renderCartSummary(preloadedState?: Partial<RootState>) {
  const testStore = setupStore(preloadedState);
  const testRouter = createMemoryRouter(
    [
      { path: '/catalog', element: <CartSummary /> },
      { path: '/cart', element: <h2>Cart page</h2> },
    ],
    { initialEntries: ['/catalog'] },
  );

  render(
    <Provider store={testStore}>
      <RouterProvider router={testRouter} />
    </Provider>,
  );

  return { testStore, testRouter };
}

describe('CartSummary', () => {
  it('renders zero count and total when cart is empty', () => {
    renderCartSummary();

    expect(screen.getByText('0 / 0.00 $')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/cart');
  });

  it('displays total count and formatted total price from store', () => {
    renderCartSummary({
      cart: {
        items: [
          {
            product: { id: 1, title: 'Backpack', price: 49.5, image: 'bag.png' },
            quantity: 2,
          },
          {
            product: { id: 2, title: 'Mug', price: 10.25, image: 'mug.png' },
            quantity: 1,
          },
        ],
      },
    });

    expect(screen.getByText('3 / 109.25 $')).toBeInTheDocument();
    expect(
      screen.getByLabelText('3 items in the cart, with a total value of $109.25'),
    ).toBeInTheDocument();
  });

  it('navigates to /cart when clicked', async () => {
    const user = userEvent.setup();
    const { testRouter } = renderCartSummary();

    await user.click(screen.getByRole('link'));

    expect(testRouter.state.location.pathname).toBe('/cart');
    expect(await screen.findByRole('heading', { name: 'Cart page' })).toBeInTheDocument();
  });
});
