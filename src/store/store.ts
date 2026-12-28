import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { cartReducer, type CartState } from './cartSlice';
import { productsReducer, type ProductsState } from './productsSlice';
import { createCartListenerMiddleware } from './cartListenerMiddleware';
import { loadCartItems } from './helpers/loadCartItems';

export type RootState = {
  cart: CartState;
  products: ProductsState;
};

const rootReducer = combineReducers({
  cart: cartReducer,
  products: productsReducer,
});

export function setupStore(preloadedStateFromLS?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState: preloadedStateFromLS,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(createCartListenerMiddleware()),
  });
}

export const store = setupStore({
  cart: { items: loadCartItems() },
});

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
