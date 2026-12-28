import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { setupStore, type RootState } from '../../store/store';
import Cart from './Cart';

function renderCart(preloadedState?: Partial<RootState>) {
  const testStore = setupStore(preloadedState);
  const testRouter = createMemoryRouter(
    [
      { path: '/', element: <h2>Catalog page</h2> },
      { path: '/cart', element: <Cart /> },
    ],
    { initialEntries: ['/cart'] },
  );

  render(
    <Provider store={testStore}>
      <RouterProvider router={testRouter} />
    </Provider>,
  );

  return { testStore, testRouter };
}

describe('Cart empty state', () => {
  it('shows empty message and link to catalog', () => {
    renderCart();

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The cart is empty' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to “Catalog”' })).toHaveAttribute('href', '/');
  });
});

describe('Cart with items', () => {
  const initialCart: Partial<RootState> = {
    cart: {
      items: [
        {
          product: { id: 1, title: 'Backpack', price: 50, image: 'bag.png' },
          quantity: 2,
        },
        {
          product: { id: 2, title: 'Mug', price: 10, image: 'mug.png' },
          quantity: 1,
        },
      ],
    },
  };

  it('renders items, updates quantities and total price, and removes item', async () => {
    const user = userEvent.setup();
    renderCart(initialCart);

    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mug' })).toBeInTheDocument();
    expect(screen.getByText('110.00 $')).toBeInTheDocument();

    const increaseButtons = screen.getAllByRole('button', { name: 'increase' });
    await user.click(increaseButtons[0]!);
    expect(screen.getByText('160.00 $')).toBeInTheDocument();

    const removeButtons = screen.getAllByRole('button', { name: 'remove item' });
    await user.click(removeButtons[1]!);
    expect(screen.queryByRole('heading', { name: 'Mug' })).not.toBeInTheDocument();
    expect(screen.getByText('150.00 $', { selector: 'strong' })).toBeInTheDocument();
  });

  it('clears the entire cart on clear cart button click', async () => {
    const user = userEvent.setup();
    renderCart(initialCart);

    await user.click(screen.getByRole('button', { name: 'clear cart' }));

    expect(screen.getByRole('heading', { name: 'The cart is empty' })).toBeInTheDocument();
  });
});
