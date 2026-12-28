import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from '../../types/product';
import { loadCartItems } from './loadCartItems';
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

describe('loadCartItems valid and empty cases', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns empty array when storage key is missing', () => {
    expect(loadCartItems()).toEqual([]);
  });

  it('returns parsed array when stored items match CartItem schema', () => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(validItems));
    expect(loadCartItems()).toEqual(validItems);
  });

  it('returns empty array when JSON is malformed or getItem throws', () => {
    localStorage.setItem(STORAGE_KEYS.cart, '{broken json');
    expect(loadCartItems()).toEqual([]);

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    expect(loadCartItems()).toEqual([]);
  });
});

describe('loadCartItems validation guards', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it.each([
    ['non-array JSON', { items: validItems }],
    ['null element', [null]],
    ['array element', [[]]],
    ['zero quantity', [{ product: validItems[0]?.product, quantity: 0 }]],
    ['float quantity', [{ product: validItems[0]?.product, quantity: 1.5 }]],
    ['non-object product', [{ product: 'invalid', quantity: 1 }]],
    ['zero price', [{ product: { id: 1, title: 'A', price: 0, image: 'a.png' }, quantity: 1 }]],
    ['float id', [{ product: { id: 1.2, title: 'A', price: 10, image: 'a.png' }, quantity: 1 }]],
  ])('rejects %s and returns empty array', (_label, payload) => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(payload));
    expect(loadCartItems()).toEqual([]);
  });
});
