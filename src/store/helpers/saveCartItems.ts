import { STORAGE_KEYS } from '../../constants';
import type { CartItem } from '../../types/product';

export function saveCartItems(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
  } catch {
    // The storage error is intentionally ignored
  }
}
