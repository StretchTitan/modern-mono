import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil, Observable } from 'rxjs';
import { CartFacadeService } from '../services/cart-facade.service';
import { Cart, CartItem } from '../models/phone.model';
import { CelebrationButtonComponent } from './celebration/celebration-button.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, CelebrationButtonComponent],
  template: `
    <div class="cart-container">
      <h1>Shopping Cart</h1>
      
      <!-- Empty Cart State -->
      <div *ngIf="cart.items.length === 0" class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Add some phones to your cart to get started!</p>
        <a routerLink="/catalog" class="continue-shopping-btn">Continue Shopping</a>
      </div>

      <!-- Cart Items -->
      <div *ngIf="cart.items.length > 0" class="cart-content">
        <div class="cart-items">
          <div *ngFor="let item of cart.items" class="cart-item">
            <div class="item-image">
              <img [src]="item.phone.image" [alt]="item.phone.name" />
            </div>
            
            <div class="item-details">
              <h3>{{ item.phone.name }}</h3>
              <p class="brand">{{ item.phone.brand }}</p>
              <p class="color">Color: {{ item.color }}</p>
              <p class="price">{{ item.phone.price | currency }}</p>
            </div>
            
            <div class="quantity-controls">
              <label for="qty-{{ item.phone.id }}-{{ item.color }}">Quantity:</label>
              <div class="quantity-selector">
                <button 
                  (click)="decreaseQuantity(item)"
                  [disabled]="item.quantity <= 1"
                  class="qty-btn"
                  aria-label="Decrease quantity">
                  -
                </button>
                <span class="quantity">{{ item.quantity }}</span>
                <button 
                  (click)="increaseQuantity(item)"
                  class="qty-btn"
                  aria-label="Increase quantity">
                  +
                </button>
              </div>
            </div>
            
            <div class="item-total">
              <p class="total-price">{{ getItemTotal(item) | currency }}</p>
            </div>
            
            <div class="item-actions">
              <button 
                (click)="removeItem(item)"
                class="remove-btn"
                aria-label="Remove item">
                🗑️
              </button>
            </div>
          </div>
        </div>

        <!-- Cart Summary -->
        <div class="cart-summary">
          <div class="summary-card">
            <h3>Order Summary</h3>
            
            <div class="summary-line">
              <span>Items ({{ cart.itemCount }}):</span>
              <span>{{ cart.total | currency }}</span>
            </div>
            
            <div class="summary-line">
              <span>Shipping:</span>
              <span>{{ getShippingCost() | currency }}</span>
            </div>
            
            <div class="summary-line">
              <span>Tax:</span>
              <span>{{ getTax() | currency }}</span>
            </div>
            
            <hr>
            
            <div class="summary-line total">
              <span>Total:</span>
              <span>{{ getOrderTotal() | currency }}</span>
            </div>
            
            <div class="checkout-actions">
              <a routerLink="/catalog" class="continue-shopping">Continue Shopping</a>
              <button (click)="purchase()" class="purchase-btn">Purchase Now</button>
              <celebration-button></celebration-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 1rem;
    }

    h1 {
      text-align: center;
      color: #333;
      margin-bottom: 2rem;
    }

    .empty-cart {
      text-align: center;
      padding: 3rem 1rem;
      color: #666;
    }

    .empty-cart-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-cart h2 {
      margin-bottom: 1rem;
      color: #333;
    }

    .continue-shopping-btn {
      display: inline-block;
      margin-top: 1.5rem;
      padding: 0.75rem 1.5rem;
      background: #2563eb;
      color: white;
      text-decoration: none;
      border-radius: 6px;
      font-weight: bold;
      transition: background-color 0.2s;
    }

    .continue-shopping-btn:hover {
      background: #1d4ed8;
    }

    .cart-content {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: 2rem;
      align-items: start;
    }

    .cart-items {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .cart-item {
      display: grid;
      grid-template-columns: 100px 1fr auto auto auto;
      gap: 1rem;
      padding: 1rem;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background: white;
      align-items: center;
    }

    .item-image {
      width: 100px;
      height: 100px;
      border-radius: 6px;
      overflow: hidden;
    }

    .item-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .item-details h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.1rem;
    }

    .item-details p {
      margin: 0.25rem 0;
      color: #666;
    }

    .brand {
      font-weight: bold;
    }

    .price {
      font-size: 1.1rem;
      font-weight: bold;
      color: #2563eb;
    }

    .quantity-controls label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: bold;
      color: #333;
    }

    .quantity-selector {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      overflow: hidden;
    }

    .qty-btn {
      padding: 0.5rem 0.75rem;
      background: #f8f9fa;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      font-weight: bold;
      transition: background-color 0.2s;
    }

    .qty-btn:hover:not(:disabled) {
      background: #e9ecef;
    }

    .qty-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .quantity {
      padding: 0.5rem;
      min-width: 2rem;
      text-align: center;
      font-weight: bold;
    }

    .item-total {
      text-align: right;
    }

    .total-price {
      font-size: 1.2rem;
      font-weight: bold;
      color: #333;
      margin: 0;
    }

    .item-actions {
      display: flex;
      justify-content: center;
    }

    .remove-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 4px;
      transition: background-color 0.2s;
    }

    .remove-btn:hover {
      background: #fee2e2;
    }

    .cart-summary {
      position: sticky;
      top: 1rem;
    }

    .summary-card {
      padding: 1.5rem;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background: white;
    }

    .summary-card h3 {
      margin: 0 0 1rem 0;
      color: #333;
    }

    .summary-line {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.75rem;
      color: #666;
    }

    .summary-line.total {
      font-size: 1.2rem;
      font-weight: bold;
      color: #333;
    }

    .summary-card hr {
      border: none;
      border-top: 1px solid #e0e0e0;
      margin: 1rem 0;
    }

    .checkout-actions {
      margin-top: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .continue-shopping {
      text-align: center;
      padding: 0.5rem;
      color: #2563eb;
      text-decoration: none;
      border: 1px solid #2563eb;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .continue-shopping:hover {
      background: #2563eb;
      color: white;
    }

    .checkout-btn {
      display: block;
      text-align: center;
      padding: 0.75rem;
      background: #10b981;
      color: white;
      text-decoration: none;
      border-radius: 6px;
      font-weight: bold;
      transition: background-color 0.2s;
    }

    .checkout-btn:hover {
      background: #059669;
    }

    .purchase-btn {
      padding: 0.75rem;
      background: #10b981;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .purchase-btn:hover {
      background: #059669;
    }

    @media (max-width: 768px) {
      .cart-content {
        grid-template-columns: 1fr;
      }

      .cart-item {
        grid-template-columns: 80px 1fr;
        gap: 0.75rem;
      }

      .item-details {
        grid-column: 1 / -1;
      }

      .quantity-controls {
        justify-self: start;
      }

      .item-total {
        justify-self: end;
        text-align: right;
      }

      .item-actions {
        grid-column: 1 / -1;
        justify-self: center;
        margin-top: 0.5rem;
      }
    }
  `]
})
export class CartComponent implements OnInit, OnDestroy {
  private cartFacade = inject(CartFacadeService);
  
  cart$: Observable<Cart> = this.cartFacade.cart$;
  cart: Cart = { items: [], total: 0, itemCount: 0 };
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    // Initialize the cart from localStorage
    this.cartFacade.initializeCart();
    
    // Subscribe to cart changes
    this.cart$.pipe(takeUntil(this.destroy$))
      .subscribe(cart => {
        this.cart = cart;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  increaseQuantity(item: CartItem): void {
    this.cartFacade.updateQuantity(item.phone.id, item.quantity + 1, item.color);
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      this.cartFacade.updateQuantity(item.phone.id, item.quantity - 1, item.color);
    }
  }

  removeItem(item: CartItem): void {
    this.cartFacade.removeFromCart(item.phone.id, item.color);
  }

  getItemTotal(item: CartItem): number {
    return item.phone.price * item.quantity;
  }

  getShippingCost(): number {
    // Free shipping over $500, otherwise $9.99
    return this.cart.total >= 500 ? 0 : 9.99;
  }

  getTax(): number {
    // 8.5% tax
    return this.cart.total * 0.085;
  }

  getOrderTotal(): number {
    return this.cart.total + this.getShippingCost() + this.getTax();
  }

  purchase(): void {
    this.cartFacade.purchase();
  }
}