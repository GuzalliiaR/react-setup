import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  addProductInCart,
  removeProductInCart,
  increaseProductInCart,
  decreaseProductInCart,
  clearCart,
} from './cartSlice';
import { saveCartItems } from './helpers/saveCartItems';
import { type RootState } from './store';

export function createCartListenerMiddleware() {
  const listenerMiddleware = createListenerMiddleware();
  const startAppListener = listenerMiddleware.startListening.withTypes<RootState>();

  startAppListener({
    matcher: isAnyOf(
      addProductInCart,
      removeProductInCart,
      increaseProductInCart,
      decreaseProductInCart,
      clearCart,
    ),
    effect: (_action, listenerApi) => {
      const updateItems = listenerApi.getState().cart.items;
      saveCartItems(updateItems);
    },
  });

  return listenerMiddleware.middleware;
}
