import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, map, take } from 'rxjs';
import { CartActions } from '../store/cart/cart.actions';
import { NotificationActions } from '../store/notification/notification.actions';
import { selectCart, selectCartItems, selectCartTotal, selectCartItemCount } from '../store/cart/cart.selectors';
import { Cart, CartItem, Phone } from '../models/phone.model';

/**
 * Cart Facade Service
 * 
 * Provides a clean API interface for cart operations using NgRx store.
 * This facade maintains the same interface as the original CartService
 * to ensure minimal breaking changes when migrating components.
 */
@Injectable({
  providedIn: 'root'
})
export class CartFacadeService {
  private store = inject(Store);

  // Observables
  readonly cart$: Observable<Cart> = this.store.select(selectCart);
  readonly cartItems$: Observable<CartItem[]> = this.store.select(selectCartItems);
  readonly cartTotal$: Observable<number> = this.store.select(selectCartTotal);
  readonly cartItemCount$: Observable<number> = this.store.select(selectCartItemCount);

  // Additional convenience observables
  readonly isCartEmpty$: Observable<boolean> = this.cartItemCount$.pipe(
    map(count => count === 0)
  );

  readonly hasItemsInCart$: Observable<boolean> = this.cartItemCount$.pipe(
    map(count => count > 0)
  );

  /**
   * Initialize the cart by loading data from localStorage
   */
  initializeCart(): void {
    this.store.dispatch(CartActions.loadCart());
  }

  /**
   * Add an item to the cart
   * @param phone The phone to add
   * @param quantity The quantity to add (default: 1)
   * @param color The selected color (default: 'default')
   */
  addToCart(phone: Phone, quantity: number = 1, color: string = 'default'): void {
    this.store.dispatch(CartActions.addItem({ phone, quantity, color }));
    
    // Show success notification (will persist until manually dismissed)
    this.store.dispatch(NotificationActions.showCartAdded({ 
      itemName: phone.name
    }));
  }

  /**
   * Remove an item from the cart
   * @param phoneId The ID of the phone to remove
   * @param color The color variant to remove (default: 'default')
   */
  removeFromCart(phoneId: string, color: string = 'default'): void {
    this.store.dispatch(CartActions.removeItem({ phoneId, color }));
  }

  /**
   * Update the quantity of an item in the cart
   * @param phoneId The ID of the phone
   * @param quantity The new quantity
   * @param color The color variant (default: 'default')
   */
  updateQuantity(phoneId: string, quantity: number, color: string = 'default'): void {
    this.store.dispatch(CartActions.updateItemQuantity({ phoneId, quantity, color }));
  }

  /**
   * Clear all items from the cart
   */
  clearCart(): void {
    this.store.dispatch(CartActions.clearCart());
  }

  /**
   * Get the current cart state (one-time snapshot)
   * @returns Promise that resolves to the current cart
   */
  getCurrentCart(): Promise<Cart> {
    return this.cart$.pipe(take(1)).toPromise() || Promise.resolve({ items: [], total: 0, itemCount: 0 });
  }

  /**
   * Get the current cart items (one-time snapshot)
   * @returns Promise that resolves to the current cart items
   */
  getCurrentCartItems(): Promise<CartItem[]> {
    return this.cartItems$.pipe(take(1)).toPromise() || Promise.resolve([]);
  }

  /**
   * Get the current cart total (one-time snapshot)
   * @returns Promise that resolves to the current total
   */
  getCurrentTotal(): Promise<number> {
    return this.cartTotal$.pipe(take(1)).toPromise() || Promise.resolve(0);
  }

  /**
   * Check if a specific item is in the cart
   * @param phoneId The ID of the phone to check
   * @param color The color variant to check (default: 'default')
   * @returns Observable that emits boolean indicating if item is in cart
   */
  isItemInCart(phoneId: string, color: string = 'default'): Observable<boolean> {
    return this.cartItems$.pipe(
      map(items => items.some(item => item.phone.id === phoneId && item.color === color))
    );
  }

  /**
   * Get the quantity of a specific item in the cart
   * @param phoneId The ID of the phone
   * @param color The color variant (default: 'default')
   * @returns Observable that emits the quantity of the item
   */
  getItemQuantity(phoneId: string, color: string = 'default'): Observable<number> {
    return this.cartItems$.pipe(
      map(items => {
        const item = items.find(item => item.phone.id === phoneId && item.color === color);
        return item ? item.quantity : 0;
      })
    );
  }

  /**
   * Get all items for a specific phone (all color variants)
   * @param phoneId The ID of the phone
   * @returns Observable that emits array of cart items for the phone
   */
  getPhoneItems(phoneId: string): Observable<CartItem[]> {
    return this.cartItems$.pipe(
      map(items => items.filter(item => item.phone.id === phoneId))
    );
  }

  /**
   * Get the total quantity of all variants of a specific phone
   * @param phoneId The ID of the phone
   * @returns Observable that emits the total quantity for all variants
   */
  getPhoneTotalQuantity(phoneId: string): Observable<number> {
    return this.getPhoneItems(phoneId).pipe(
      map(items => items.reduce((total, item) => total + item.quantity, 0))
    );
  }

  /**
   * Process purchase and clear cart
   */
  purchase(): void {
    // Get current cart state first
    this.cartTotal$.pipe(take(1)).subscribe(total => {
      this.cartItemCount$.pipe(take(1)).subscribe(itemCount => {
        // Show success notification
        this.store.dispatch(NotificationActions.showPurchaseSuccess({
          totalAmount: total,
          itemCount
        }));
        
        // Clear the cart
        this.store.dispatch(CartActions.clearCart());
      });
    });
  }
}