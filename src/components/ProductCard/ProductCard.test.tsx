import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { type Product } from '../../types/product';
import { setupStore, type RootState } from '../../store/store';
import ProductCard from './ProductCard';

const sampleProduct: Product = {
  id: 1,
  title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
  price: 109.95,
  description:
    'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday',
  category: "men's clothing",
  image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
};

function renderProductCard(preloadedState?: Partial<RootState>) {
  const testStore = setupStore(preloadedState);

  render(
    <Provider store={testStore}>
      <ProductCard product={sampleProduct} />
    </Provider>,
  );

  return { testStore };
}

describe('ProductCard display', () => {
  it('renders product details and zero quantity when not in cart', () => {
    renderProductCard();

    expect(screen.getByText("men's clothing")).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('109.95 $')).toBeInTheDocument();
    expect(screen.getByText('Quantity in cart: 0')).toBeInTheDocument();
  });

  it('reads quantity only for its own product id', () => {
    renderProductCard({
      cart: {
        items: [
          {
            product: { id: 1, title: 'Backpack', price: 50, image: 'bag.png' },
            quantity: 3,
          },
          {
            product: { id: 2, title: 'Mug', price: 10, image: 'mug.png' },
            quantity: 7,
          },
        ],
      },
    });

    expect(screen.getByText('Quantity in cart: 3')).toBeInTheDocument();
  });
});

describe('ProductCard actions', () => {
  it('dispatches addProductInCart and updates quantity on button click', async () => {
    const user = userEvent.setup();
    const { testStore } = renderProductCard();

    const button = screen.getByRole('button', { name: 'add to cart' });
    await user.click(button);
    await user.click(button);

    expect(screen.getByText('Quantity in cart: 2')).toBeInTheDocument();
    expect(testStore.getState().cart.items).toEqual([
      {
        product: {
          id: 1,
          title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
          price: 109.95,
          image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
        },
        quantity: 2,
      },
    ]);
  });
});
