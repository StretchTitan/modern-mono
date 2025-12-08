import { createFeatureSelector, createSelector } from '@ngrx/store';
import { Cart, CartItem } from '../../models/phone.model';

export const CART_FEATURE_KEY = 'cart';

export interface CartState {
  cart: Cart;
  loading: boolean;
  error: string | null;
}

export interface AppState {
  [CART_FEATURE_KEY]: CartState;
}

export const initialCartState: CartState = {
  cart: {
    items: [],
    total: 0,
    itemCount: 0
  },
  loading: false,
  error: null
};

// Feature selector
export const selectCartFeature = createFeatureSelector<CartState>(CART_FEATURE_KEY);

// Cart selectors
export const selectCart = createSelector(
  selectCartFeature,
  (state: CartState) => state.cart
);

export const selectCartItems = createSelector(
  selectCart,
  (cart: Cart) => cart.items
);

export const selectCartTotal = createSelector(
  selectCart,
  (cart: Cart) => cart.total
);

export const selectCartItemCount = createSelector(
  selectCart,
  (cart: Cart) => cart.itemCount
);

export const selectCartLoading = createSelector(
  selectCartFeature,
  (state: CartState) => state.loading
);

export const selectCartError = createSelector(
  selectCartFeature,
  (state: CartState) => state.error
);

// Computed selectors
export const selectIsCartEmpty = createSelector(
  selectCartItems,
  (items: CartItem[]) => items.length === 0
);

export const selectCartItemById = (phoneId: string, color: string) => createSelector(
  selectCartItems,
  (items: CartItem[]) => items.find(item => 
    item.phone.id === phoneId && item.color === color
  )
);

export const selectCartItemQuantity = (phoneId: string, color: string) => createSelector(
  selectCartItemById(phoneId, color),
  (item: CartItem | undefined) => item?.quantity || 0
);

export const selectIsItemInCart = (phoneId: string, color: string) => createSelector(
  selectCartItems,
  (items: CartItem[]) => items.some(item => 
    item.phone.id === phoneId && item.color === color
  )
);