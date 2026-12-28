import { describe, expect, it } from 'vitest';
import type { Product } from '../types/product';
import { productsReducer, selectProducts, updateProducts } from './productsSlice';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
    price: 109.95,
    description:
      'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve, your everyday',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
  },
];

describe('productsSlice', () => {
  it('replaces items in catalog', () => {
    const nextState = productsReducer({ items: [] }, updateProducts(mockProducts));
    expect(nextState.items).toEqual(mockProducts);
  });

  it('returns items', () => {
    const nextState = productsReducer({ items: [] }, updateProducts(mockProducts));
    expect(selectProducts({ products: nextState })).toEqual(mockProducts);
  });
});
