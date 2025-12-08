import { createReducer, on, createFeature } from '@ngrx/store';
import { CartActions } from './cart.actions';
import { CartState, initialCartState } from './cart.selectors';
import { Cart, CartItem } from '../../models/phone.model';

export const cartReducer = createReducer(
  initialCartState,

  // Load cart actions
  on(CartActions.loadCart, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),

  on(CartActions.loadCartSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),

  on(CartActions.loadCartFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Add item actions
  on(CartActions.addItem, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),

  on(CartActions.addItemSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),

  on(CartActions.addItemFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Remove item actions
  on(CartActions.removeItem, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),

  on(CartActions.removeItemSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),

  on(CartActions.removeItemFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Update quantity actions
  on(CartActions.updateItemQuantity, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),

  on(CartActions.updateItemQuantitySuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),

  on(CartActions.updateItemQuantityFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Clear cart actions
  on(CartActions.clearCart, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),

  on(CartActions.clearCartSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),

  on(CartActions.clearCartFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Cart totals update
  on(CartActions.cartTotalsUpdated, (state, { total, itemCount }): CartState => ({
    ...state,
    cart: {
      ...state.cart,
      total,
      itemCount
    }
  })),

  // Storage actions
  on(CartActions.saveCartToStorage, (state): CartState => state), // No state change needed

  on(CartActions.saveCartToStorageFailure, (state, { error }): CartState => ({
    ...state,
    error
  }))
);

// Create the cart feature
export const cartFeature = createFeature({
  name: 'cart',
  reducer: cartReducer
});