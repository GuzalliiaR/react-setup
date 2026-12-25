import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '../types/product';

export interface ProductsState {
  items: Product[];
}

const initialState: ProductsState = { items: [] };

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    updateProducts(state, action: PayloadAction<Product[]>) {
      state.items = action.payload;
    },
  },
  selectors: {
    selectProducts: (sliceState) => sliceState.items,
  },
});

export const { updateProducts } = productsSlice.actions;
export const { selectProducts } = productsSlice.selectors;
export const productsReducer = productsSlice.reducer;
