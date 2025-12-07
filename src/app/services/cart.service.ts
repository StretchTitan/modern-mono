import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Cart, Phone } from '../models/phone.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: Cart = {
    items: [],
    total: 0,
    itemCount: 0
  };

  private cartSubject = new BehaviorSubject<Cart>(this.cart);
  cart$ = this.cartSubject.asObservable();

  constructor() {
    this.loadCartFromStorage();
  }

  addToCart(phone: Phone, quantity = 1, color: string): void {
    const existingItem = this.cart.items.find(
      item => item.phone.id === phone.id && item.color === color
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.cart.items.push({ phone, quantity, color });
    }

    this.updateCart();
  }

  removeFromCart(phoneId: string, color: string): void {
    this.cart.items = this.cart.items.filter(
      item => !(item.phone.id === phoneId && item.color === color)
    );
    this.updateCart();
  }

  updateQuantity(phoneId: string, color: string, quantity: number): void {
    const item = this.cart.items.find(
      item => item.phone.id === phoneId && item.color === color
    );

    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(phoneId, color);
      } else {
        item.quantity = quantity;
        this.updateCart();
      }
    }
  }

  clearCart(): void {
    this.cart.items = [];
    this.updateCart();
  }

  getCart(): Observable<Cart> {
    return this.cart$;
  }

  getCartItemCount(): number {
    return this.cart.itemCount;
  }

  getCartTotal(): number {
    return this.cart.total;
  }

  isInCart(phoneId: string, color: string): boolean {
    return this.cart.items.some(
      item => item.phone.id === phoneId && item.color === color
    );
  }

  getItemQuantity(phoneId: string, color: string): number {
    const item = this.cart.items.find(
      item => item.phone.id === phoneId && item.color === color
    );
    return item ? item.quantity : 0;
  }

  private updateCart(): void {
    this.cart.total = this.calculateTotal();
    this.cart.itemCount = this.calculateItemCount();
    this.cartSubject.next({ ...this.cart });
    this.saveCartToStorage();
  }

  private calculateTotal(): number {
    return this.cart.items.reduce(
      (total, item) => total + (item.phone.price * item.quantity), 
      0
    );
  }

  private calculateItemCount(): number {
    return this.cart.items.reduce(
      (count, item) => count + item.quantity, 
      0
    );
  }

  private saveCartToStorage(): void {
    try {
      localStorage.setItem('phone-cart', JSON.stringify(this.cart));
    } catch (error) {
      console.warn('Failed to save cart to localStorage:', error);
    }
  }

  private loadCartFromStorage(): void {
    try {
      const savedCart = localStorage.getItem('phone-cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        this.cart = {
          ...parsedCart,
          total: this.calculateTotal(),
          itemCount: this.calculateItemCount()
        };
        this.cartSubject.next({ ...this.cart });
      }
    } catch (error) {
      console.warn('Failed to load cart from localStorage:', error);
      this.cart = { items: [], total: 0, itemCount: 0 };
    }
  }
}