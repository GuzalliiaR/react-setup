import { STORAGE_KEYS } from '../../constants';
import type { CartItem, CartProduct } from '../../types/product';

function isRecord(value: unknown): value is Record<string, unknown> {
  const isObject = typeof value === 'object';
  const isNotNull = value !== null;
  const isArray = Array.isArray(value);
  return isObject && isNotNull && !isArray;
}

function isCartProduct(value: unknown): value is CartProduct {
  if (!isRecord(value)) return false;

  const idIsValid = typeof value.id === 'number' && Number.isInteger(value.id);
  const titleIsValid = typeof value.title === 'string';
  const priceIsValid =
    typeof value.price === 'number' && Number.isFinite(value.price) && value.price > 0;
  const imageIsValid = typeof value.image === 'string';
  return idIsValid && titleIsValid && priceIsValid && imageIsValid;
}

function isCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;

  const quantityIsValid =
    typeof value.quantity === 'number' && Number.isInteger(value.quantity) && value.quantity > 0;
  const productIsValid = isCartProduct(value.product);
  return quantityIsValid && productIsValid;
}

export function loadCartItems(): CartItem[] {
  try {
    const cartItems = localStorage.getItem(STORAGE_KEYS.cart);

    if (cartItems === null) return [];

    const parseCartItems: unknown = JSON.parse(cartItems);

    if (!(Array.isArray(parseCartItems) && parseCartItems.every((item) => isCartItem(item)))) {
      return [];
    }

    return parseCartItems;
  } catch {
    return [];
  }
}
