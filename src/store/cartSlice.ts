import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, CartProduct } from '../types/product';

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addProductInCart(state, action: PayloadAction<CartProduct>) {
      const { id, title, price, image } = action.payload;
      const productInCart = state.items.find((item) => item.product.id === id);

      if (productInCart) {
        productInCart.quantity += 1;
      } else {
        state.items.push({
          product: { id, title, price, image },
          quantity: 1,
        });
      }
    },
    removeProductInCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.product.id !== action.payload);
    },
    increaseProductInCart(state, action: PayloadAction<number>) {
      const productInCart = state.items.find((item) => item.product.id === action.payload);
      if (productInCart) productInCart.quantity += 1;
    },
    decreaseProductInCart(state, action: PayloadAction<number>) {
      const productInCart = state.items.find((item) => item.product.id === action.payload);
      if (productInCart && productInCart.quantity > 1) {
        productInCart.quantity -= 1;
      }
    },
    clearCart(state) {
      state.items = [];
    },
  },
  selectors: {
    selectCartItems: (sliceState) => sliceState.items,
    selectCartTotalCount: (sliceState) =>
      sliceState.items.reduce((count, currentItem) => count + currentItem.quantity, 0),
    selectCartTotalPrice: (sliceState) =>
      sliceState.items.reduce(
        (sum, currentItem) => sum + currentItem.product.price * currentItem.quantity,
        0,
      ),
    selectItemQuantityById: (sliceState, productId: number): number => {
      const productInCart = sliceState.items.find((item) => item.product.id === productId);
      return productInCart?.quantity ?? 0;
    },
  },
});

export const {
  addProductInCart,
  removeProductInCart,
  increaseProductInCart,
  decreaseProductInCart,
  clearCart,
} = cartSlice.actions;
export const {
  selectCartItems,
  selectCartTotalCount,
  selectCartTotalPrice,
  selectItemQuantityById,
} = cartSlice.selectors;
export const cartReducer = cartSlice.reducer;
