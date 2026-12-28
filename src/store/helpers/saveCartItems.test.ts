import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from '../../types/product';
import { saveCartItems } from './saveCartItems';
import { STORAGE_KEYS } from '../../constants';

const validItems: CartItem[] = [
  {
    product: {
      id: 1,
      title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
      price: 109.95,
      image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
    },
    quantity: 2,
  },
];

describe('saveCartItems', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('serializes cart items under STORAGE_KEYS.cart', () => {
    saveCartItems(validItems);
    expect(localStorage.getItem(STORAGE_KEYS.cart)).toEqual(JSON.stringify(validItems));
  });

  it('swallows QuotaExceededError without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    expect(() => saveCartItems(validItems)).not.toThrow();
  });
});
