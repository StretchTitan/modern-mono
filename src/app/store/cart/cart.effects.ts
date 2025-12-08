import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of, EMPTY } from 'rxjs';
import { map, catchError, withLatestFrom, tap, switchMap, mergeMap } from 'rxjs/operators';
import { CartActions } from './cart.actions';
import { selectCart, selectCartItems } from './cart.selectors';
import { Cart, CartItem } from '../../models/phone.model';

@Injectable()
export class CartEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);

  // Load cart from localStorage on app start
  loadCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.loadCart),
      switchMap(() => {
        try {
          const savedCart = localStorage.getItem('phone-cart');
          if (savedCart) {
            const parsedCart = JSON.parse(savedCart) as Cart;
            // Recalculate totals to ensure accuracy
            const recalculatedCart = this.recalculateCartTotals(parsedCart);
            return of(CartActions.loadCartSuccess({ cart: recalculatedCart }));
          }
          return of(CartActions.loadCartSuccess({ 
            cart: { items: [], total: 0, itemCount: 0 } 
          }));
        } catch (error) {
          console.warn('Failed to load cart from localStorage:', error);
          return of(CartActions.loadCartFailure({ 
            error: 'Failed to load saved cart data' 
          }));
        }
      })
    )
  );

  // Add item to cart
  addItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.addItem),
      withLatestFrom(this.store.select(selectCartItems)),
      mergeMap(([action, currentItems]) => {
        try {
          const { phone, quantity, color } = action;
          const updatedItems = [...currentItems];
          
          const existingItemIndex = updatedItems.findIndex(
            item => item.phone.id === phone.id && item.color === color
          );

          if (existingItemIndex >= 0) {
            updatedItems[existingItemIndex] = {
              ...updatedItems[existingItemIndex],
              quantity: updatedItems[existingItemIndex].quantity + quantity
            };
          } else {
            updatedItems.push({ phone, quantity, color });
          }

          const updatedCart = this.recalculateCartTotals({ 
            items: updatedItems, 
            total: 0, 
            itemCount: 0 
          });

          return of(CartActions.addItemSuccess({ cart: updatedCart }));
        } catch (error) {
          return of(CartActions.addItemFailure({ 
            error: 'Failed to add item to cart' 
          }));
        }
      })
    )
  );

  // Remove item from cart
  removeItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.removeItem),
      withLatestFrom(this.store.select(selectCartItems)),
      mergeMap(([action, currentItems]) => {
        try {
          const { phoneId, color } = action;
          const updatedItems = currentItems.filter(
            item => !(item.phone.id === phoneId && item.color === color)
          );

          const updatedCart = this.recalculateCartTotals({ 
            items: updatedItems, 
            total: 0, 
            itemCount: 0 
          });

          return of(CartActions.removeItemSuccess({ cart: updatedCart }));
        } catch (error) {
          return of(CartActions.removeItemFailure({ 
            error: 'Failed to remove item from cart' 
          }));
        }
      })
    )
  );

  // Update item quantity
  updateItemQuantity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.updateItemQuantity),
      withLatestFrom(this.store.select(selectCartItems)),
      mergeMap(([action, currentItems]) => {
        try {
          const { phoneId, color, quantity } = action;

          if (quantity <= 0) {
            // Remove item if quantity is 0 or less
            return of(CartActions.removeItem({ phoneId, color }));
          }

          const updatedItems = currentItems.map(item => {
            if (item.phone.id === phoneId && item.color === color) {
              return { ...item, quantity };
            }
            return item;
          });

          const updatedCart = this.recalculateCartTotals({ 
            items: updatedItems, 
            total: 0, 
            itemCount: 0 
          });

          return of(CartActions.updateItemQuantitySuccess({ cart: updatedCart }));
        } catch (error) {
          return of(CartActions.updateItemQuantityFailure({ 
            error: 'Failed to update item quantity' 
          }));
        }
      })
    )
  );

  // Clear cart
  clearCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.clearCart),
      mergeMap(() => {
        try {
          const emptyCart: Cart = { items: [], total: 0, itemCount: 0 };
          return of(CartActions.clearCartSuccess({ cart: emptyCart }));
        } catch (error) {
          return of(CartActions.clearCartFailure({ 
            error: 'Failed to clear cart' 
          }));
        }
      })
    )
  );

  // Save cart to localStorage after successful operations
  saveToStorage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CartActions.addItemSuccess,
        CartActions.removeItemSuccess,
        CartActions.updateItemQuantitySuccess,
        CartActions.clearCartSuccess
      ),
      withLatestFrom(this.store.select(selectCart)),
      tap(([, cart]) => {
        try {
          localStorage.setItem('phone-cart', JSON.stringify(cart));
        } catch (error) {
          console.warn('Failed to save cart to localStorage:', error);
          this.store.dispatch(CartActions.saveCartToStorageFailure({ 
            error: 'Failed to save cart to storage' 
          }));
        }
      })
    ),
    { dispatch: false }
  );

  private recalculateCartTotals(cart: Cart): Cart {
    const total = cart.items.reduce(
      (sum, item) => sum + (item.phone.price * item.quantity), 
      0
    );
    const itemCount = cart.items.reduce(
      (count, item) => count + item.quantity, 
      0
    );

    return {
      ...cart,
      total,
      itemCount
    };
  }
}