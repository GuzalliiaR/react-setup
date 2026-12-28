import { describe, expect, it } from 'vitest';
import type { Product } from '../types/product';
import {
  addProductInCart,
  cartReducer,
  clearCart,
  decreaseProductInCart,
  increaseProductInCart,
  removeProductInCart,
  selectCartItems,
  selectCartTotalCount,
  selectCartTotalPrice,
  selectItemQuantityById,
  type CartState,
} from './cartSlice';

const someProduct: Product = {
  id: 1,
  title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
  price: 109.95,
  description:
    'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday',
  category: "men's clothing",
  image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
};

const filledState: CartState = {
  items: [
    {
      product: {
        id: 1,
        title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
        price: 109.95,
        image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
      },
      quantity: 2,
    },
  ],
};

describe('cartSlice add and remove', () => {
  it('adds a new product and delete extra fields', () => {
    const nextState = cartReducer({ items: [] }, addProductInCart(someProduct));
    expect(nextState.items).toEqual([
      {
        product: {
          id: 1,
          title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
          price: 109.95,
          image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
        },
        quantity: 1,
      },
    ]);
  });

  it('increments quantity when adding an existing product', () => {
    const nextState = cartReducer(filledState, addProductInCart(someProduct));
    expect(nextState.items[0].quantity).toBe(3);
  });

  it('removes item by id', () => {
    expect(cartReducer(filledState, removeProductInCart(1))).toEqual({ items: [] });
    expect(cartReducer(filledState, removeProductInCart(250))).toEqual(filledState);
  });

  it('clear cart', () => {
    expect(cartReducer(filledState, clearCart())).toEqual({ items: [] });
  });
});

describe('cartSlice change in quantity', () => {
  it('increases quantity for existing item and ignores unknown id', () => {
    expect(cartReducer(filledState, increaseProductInCart(1)).items[0].quantity).toBe(3);
    expect(cartReducer(filledState, increaseProductInCart(255))).toEqual(filledState);
  });

  it('decreases quantity down to 1 and stops at 1 and ignores unknown id', () => {
    const toOne = cartReducer(filledState, decreaseProductInCart(1));
    const stillOne = cartReducer(toOne, decreaseProductInCart(1));

    expect(toOne.items[0].quantity).toBe(1);
    expect(stillOne.items[0].quantity).toBe(1);

    expect(cartReducer(filledState, decreaseProductInCart(222)).items[0].quantity).toBe(2);
  });
});

describe('cartSlice selectors', () => {
  const rootState = {
    cart: {
      items: [
        ...filledState.items,
        {
          product: {
            id: 2,
            title: 'Mens Casual Premium Slim Fit T-Shirts',
            price: 22.3,
            image: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_t.png',
          },
          quantity: 3,
        },
      ],
    },
  };

  it('returns items, total count, total price, and item quantity by id', () => {
    expect(selectCartItems(rootState)).toHaveLength(2);
    expect(selectCartTotalCount(rootState)).toBe(5);
    expect(selectCartTotalPrice(rootState)).toBe(286.8);
    expect(selectItemQuantityById(rootState, 2)).toBe(3);
    expect(selectItemQuantityById(rootState, 5)).toBe(0);
  });
});
