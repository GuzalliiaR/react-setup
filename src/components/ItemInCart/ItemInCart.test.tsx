import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { setupStore } from '../../store/store';
import type { CartItem } from '../../types/product';
import ItemInCart from './ItemInCart';

function renderItemInCart(item: CartItem) {
  const testStore = setupStore({
    cart: { items: [item] },
  });

  render(
    <Provider store={testStore}>
      <ItemInCart item={item} />
    </Provider>,
  );

  return { testStore };
}

describe('ItemInCart', () => {
  it('renders item details and disables decrease when quantity is 1', () => {
    renderItemInCart({
      product: { id: 1, title: 'Backpack', price: 49.5, image: 'bag.png' },
      quantity: 1,
    });

    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('49.50 $')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'decrease' })).toBeDisabled();
  });

  it('dispatches increase, decrease, and remove actions on button clicks', async () => {
    const user = userEvent.setup();
    const { testStore } = renderItemInCart({
      product: { id: 1, title: 'Backpack', price: 25, image: 'bag.png' },
      quantity: 2,
    });

    expect(screen.getByText('50.00 $')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'increase' }));
    expect(testStore.getState().cart.items[0]?.quantity).toBe(3);

    await user.click(screen.getByRole('button', { name: 'decrease' }));
    expect(testStore.getState().cart.items[0]?.quantity).toBe(2);

    await user.click(screen.getByRole('button', { name: 'remove item' }));
    expect(testStore.getState().cart.items).toEqual([]);
  });
});
