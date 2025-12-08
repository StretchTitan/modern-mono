import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Phone, Cart, CartItem } from '../../models/phone.model';

export const CartActions = createActionGroup({
  source: 'Cart',
  events: {
    // Item management actions
    'Add Item': props<{ phone: Phone; quantity: number; color: string }>(),
    'Add Item Success': props<{ cart: Cart }>(),
    'Add Item Failure': props<{ error: string }>(),

    'Remove Item': props<{ phoneId: string; color: string }>(),
    'Remove Item Success': props<{ cart: Cart }>(),
    'Remove Item Failure': props<{ error: string }>(),

    'Update Item Quantity': props<{ phoneId: string; color: string; quantity: number }>(),
    'Update Item Quantity Success': props<{ cart: Cart }>(),
    'Update Item Quantity Failure': props<{ error: string }>(),

    // Cart management actions
    'Clear Cart': emptyProps(),
    'Clear Cart Success': props<{ cart: Cart }>(),
    'Clear Cart Failure': props<{ error: string }>(),

    'Load Cart': emptyProps(),
    'Load Cart Success': props<{ cart: Cart }>(),
    'Load Cart Failure': props<{ error: string }>(),

    // Storage actions
    'Save Cart to Storage': props<{ cart: Cart }>(),
    'Save Cart to Storage Success': emptyProps(),
    'Save Cart to Storage Failure': props<{ error: string }>(),

    // Computed actions (triggered by effects for calculations)
    'Recalculate Cart Totals': props<{ items: CartItem[] }>(),
    'Cart Totals Updated': props<{ total: number; itemCount: number }>(),
  },
});

// Export individual actions for easier usage
export const {
  addItem,
  addItemSuccess,
  addItemFailure,
  removeItem,
  removeItemSuccess,
  removeItemFailure,
  updateItemQuantity,
  updateItemQuantitySuccess,
  updateItemQuantityFailure,
  clearCart,
  clearCartSuccess,
  clearCartFailure,
  loadCart,
  loadCartSuccess,
  loadCartFailure,
  saveCartToStorage,
  saveCartToStorageSuccess,
  saveCartToStorageFailure,
  recalculateCartTotals,
  cartTotalsUpdated,
} = CartActions;