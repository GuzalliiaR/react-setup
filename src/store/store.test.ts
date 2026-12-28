import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../constants';
import type { Product } from '../types/product';
import {
  addProductInCart,
  clearCart,
  decreaseProductInCart,
  increaseProductInCart,
  removeProductInCart,
} from './cartSlice';
import * as cartStorage from './helpers/saveCartItems';
import { updateProducts } from './productsSlice';
import { setupStore } from './store';

const sampleProduct: Product = {
  id: 1,
  title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
  price: 109.95,
  description:
    'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday',
  category: "men's clothing",
  image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
};

describe('setupStore isolation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('creates isolated store instances with optional preloaded state', () => {
    const firstStore = setupStore();
    const secondStore = setupStore({
      cart: {
        items: [
          {
            product: { id: 1, title: 'Backpack', price: 50, image: 'bag.png' },
            quantity: 2,
          },
        ],
      },
    });

    firstStore.dispatch(addProductInCart(sampleProduct));

    expect(firstStore.getState().cart.items[0]?.quantity).toBe(1);
    expect(secondStore.getState().cart.items[0]?.quantity).toBe(2);
  });
});

describe('cartListenerMiddleware persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persists cart items on all 5 cart actions', () => {
    const saveSpy = vi.spyOn(cartStorage, 'saveCartItems');
    const testStore = setupStore();

    testStore.dispatch(addProductInCart(sampleProduct));
    testStore.dispatch(increaseProductInCart(1));
    testStore.dispatch(decreaseProductInCart(1));
    testStore.dispatch(removeProductInCart(1));
    testStore.dispatch(clearCart());

    expect(saveSpy).toHaveBeenCalledTimes(5);
    expect(localStorage.getItem(STORAGE_KEYS.cart)).toBe('[]');
  });

  it('does not persist cart when unrelated products action is dispatched', () => {
    const saveSpy = vi.spyOn(cartStorage, 'saveCartItems');
    const testStore = setupStore();

    testStore.dispatch(updateProducts([sampleProduct]));

    expect(saveSpy).not.toHaveBeenCalled();
    expect(localStorage.getItem(STORAGE_KEYS.cart)).toBeNull();
  });
});
