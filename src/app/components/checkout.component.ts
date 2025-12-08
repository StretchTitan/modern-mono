import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil, Observable } from 'rxjs';
import { CartFacadeService } from '../services/cart-facade.service';
import { OrderService } from '../services/order.service';
import { Cart, Customer, Order } from '../models/phone.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="checkout-container">
      <h1>Checkout</h1>
      
      <!-- Empty Cart Redirect -->
      <div *ngIf="cart.items.length === 0" class="empty-cart-message">
        <h2>Your cart is empty</h2>
        <p>Please add items to your cart before proceeding to checkout.</p>
        <a routerLink="/catalog" class="continue-shopping-btn">Continue Shopping</a>
      </div>

      <!-- Checkout Form -->
      <div *ngIf="cart.items.length > 0" class="checkout-content">
        <form #checkoutForm="ngForm" (ngSubmit)="onSubmit(checkoutForm)" class="checkout-form">
          
          <!-- Customer Information -->
          <div class="section">
            <h2>Customer Information</h2>
            
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">First Name *</label>
                <input 
                  type="text" 
                  id="firstName"
                  name="firstName"
                  [(ngModel)]="customer.firstName"
                  #firstNameInput="ngModel"
                  required
                  class="form-input"
                  [class.error]="firstNameInput.invalid && firstNameInput.touched">
                <div *ngIf="firstNameInput.invalid && firstNameInput.touched" class="error-message">
                  First name is required
                </div>
              </div>
              
              <div class="form-group">
                <label for="lastName">Last Name *</label>
                <input 
                  type="text" 
                  id="lastName"
                  name="lastName"
                  [(ngModel)]="customer.lastName"
                  #lastNameInput="ngModel"
                  required
                  class="form-input"
                  [class.error]="lastNameInput.invalid && lastNameInput.touched">
                <div *ngIf="lastNameInput.invalid && lastNameInput.touched" class="error-message">
                  Last name is required
                </div>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="email">Email *</label>
                <input 
                  type="email" 
                  id="email"
                  name="email"
                  [(ngModel)]="customer.email"
                  #emailInput="ngModel"
                  required
                  email
                  class="form-input"
                  [class.error]="emailInput.invalid && emailInput.touched">
                <div *ngIf="emailInput.invalid && emailInput.touched" class="error-message">
                  <span *ngIf="emailInput.errors?.['required']">Email is required</span>
                  <span *ngIf="emailInput.errors?.['email']">Please enter a valid email</span>
                </div>
              </div>
              
              <div class="form-group">
                <label for="phone">Phone Number *</label>
                <input 
                  type="tel" 
                  id="phone"
                  name="phone"
                  [(ngModel)]="customer.phone"
                  #phoneInput="ngModel"
                  required
                  pattern="[0-9\\-\\(\\)\\+\\s]+"
                  class="form-input"
                  [class.error]="phoneInput.invalid && phoneInput.touched">
                <div *ngIf="phoneInput.invalid && phoneInput.touched" class="error-message">
                  <span *ngIf="phoneInput.errors?.['required']">Phone number is required</span>
                  <span *ngIf="phoneInput.errors?.['pattern']">Please enter a valid phone number</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="section">
            <h2>Shipping Address</h2>
            
            <div class="form-group">
              <label for="street">Street Address *</label>
              <input 
                type="text" 
                id="street"
                name="street"
                [(ngModel)]="customer.address.street"
                #streetInput="ngModel"
                required
                class="form-input"
                [class.error]="streetInput.invalid && streetInput.touched">
              <div *ngIf="streetInput.invalid && streetInput.touched" class="error-message">
                Street address is required
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="city">City *</label>
                <input 
                  type="text" 
                  id="city"
                  name="city"
                  [(ngModel)]="customer.address.city"
                  #cityInput="ngModel"
                  required
                  class="form-input"
                  [class.error]="cityInput.invalid && cityInput.touched">
                <div *ngIf="cityInput.invalid && cityInput.touched" class="error-message">
                  City is required
                </div>
              </div>
              
              <div class="form-group">
                <label for="state">State *</label>
                <select 
                  id="state"
                  name="state"
                  [(ngModel)]="customer.address.state"
                  #stateInput="ngModel"
                  required
                  class="form-input"
                  [class.error]="stateInput.invalid && stateInput.touched">
                  <option value="">Select State</option>
                  <option *ngFor="let state of states" [value]="state">{{ state }}</option>
                </select>
                <div *ngIf="stateInput.invalid && stateInput.touched" class="error-message">
                  State is required
                </div>
              </div>
              
              <div class="form-group">
                <label for="zipCode">Zip Code *</label>
                <input 
                  type="text" 
                  id="zipCode"
                  name="zipCode"
                  [(ngModel)]="customer.address.zipCode"
                  #zipInput="ngModel"
                  required
                  pattern="[0-9]{5}(-[0-9]{4})?"
                  class="form-input"
                  [class.error]="zipInput.invalid && zipInput.touched">
                <div *ngIf="zipInput.invalid && zipInput.touched" class="error-message">
                  <span *ngIf="zipInput.errors?.['required']">Zip code is required</span>
                  <span *ngIf="zipInput.errors?.['pattern']">Please enter a valid zip code</span>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label for="country">Country *</label>
              <select 
                id="country"
                name="country"
                [(ngModel)]="customer.address.country"
                #countryInput="ngModel"
                required
                class="form-input"
                [class.error]="countryInput.invalid && countryInput.touched">
                <option value="">Select Country</option>
                <option value="United States">United States</option>
                <option value="Canada">Canada</option>
              </select>
              <div *ngIf="countryInput.invalid && countryInput.touched" class="error-message">
                Country is required
              </div>
            </div>
          </div>

          <!-- Order Summary -->
          <div class="section">
            <h2>Order Summary</h2>
            
            <div class="order-items">
              <div *ngFor="let item of cart.items" class="order-item">
                <img [src]="item.phone.image" [alt]="item.phone.name" class="item-image">
                <div class="item-details">
                  <h4>{{ item.phone.name }}</h4>
                  <p>Color: {{ item.color }}</p>
                  <p>Quantity: {{ item.quantity }}</p>
                </div>
                <div class="item-price">
                  {{ item.phone.price * item.quantity | currency }}
                </div>
              </div>
            </div>
            
            <div class="order-totals">
              <div class="total-line">
                <span>Subtotal:</span>
                <span>{{ cart.total | currency }}</span>
              </div>
              <div class="total-line">
                <span>Shipping:</span>
                <span>{{ getShippingCost() | currency }}</span>
              </div>
              <div class="total-line">
                <span>Tax:</span>
                <span>{{ getTax() | currency }}</span>
              </div>
              <div class="total-line final-total">
                <span>Total:</span>
                <span>{{ getOrderTotal() | currency }}</span>
              </div>
            </div>
          </div>

          <!-- Payment Method (Mock) -->
          <div class="section">
            <h2>Payment Method</h2>
            <div class="payment-info">
              <p>🔒 This is a demo store. No real payment processing occurs.</p>
              <p>Your order will be placed for demonstration purposes only.</p>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="submit-section">
            <a routerLink="/cart" class="back-btn">Back to Cart</a>
            <button 
              type="submit" 
              [disabled]="checkoutForm.invalid || processing"
              class="place-order-btn">
              {{ processing ? 'Processing...' : 'Place Order' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Order Confirmation Modal -->
    <div *ngIf="orderPlaced" 
         class="modal-overlay" 
         (click)="closeOrderConfirmation()"
         (keyup.escape)="closeOrderConfirmation()"
         tabindex="0"
         role="dialog"
         aria-modal="true"
         aria-labelledby="modal-title">
      <div class="modal-content" 
           (click)="$event.stopPropagation()"
           (keyup)="$event.stopPropagation()"
           tabindex="-1">
        <div class="confirmation-header">
          <h2 id="modal-title">✅ Order Placed Successfully!</h2>
        </div>
        <div class="confirmation-body">
          <p><strong>Order ID:</strong> {{ confirmedOrder?.id }}</p>
          <p><strong>Tracking Number:</strong> {{ confirmedOrder?.trackingNumber }}</p>
          <p><strong>Total:</strong> {{ getOrderTotal() | currency }}</p>
          <p>Thank you for your order! You will receive a confirmation email shortly.</p>
        </div>
        <div class="confirmation-footer">
          <button (click)="continueShopping()" class="continue-btn">Continue Shopping</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .checkout-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 1rem;
    }

    h1 {
      text-align: center;
      color: #333;
      margin-bottom: 2rem;
    }

    .empty-cart-message {
      text-align: center;
      padding: 3rem;
      color: #666;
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

    .checkout-form {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .section {
      padding: 1.5rem;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background: white;
    }

    .section h2 {
      margin: 0 0 1.5rem 0;
      color: #333;
      border-bottom: 2px solid #f0f0f0;
      padding-bottom: 0.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      margin-bottom: 0.5rem;
      font-weight: bold;
      color: #333;
    }

    .form-input {
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      transition: border-color 0.2s;
    }

    .form-input:focus {
      outline: none;
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
    }

    .form-input.error {
      border-color: #dc2626;
      box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.1);
    }

    .error-message {
      color: #dc2626;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .order-items {
      margin-bottom: 1.5rem;
    }

    .order-item {
      display: grid;
      grid-template-columns: 60px 1fr auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .order-item:last-child {
      border-bottom: none;
    }

    .item-image {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 4px;
    }

    .item-details h4 {
      margin: 0 0 0.25rem 0;
      color: #333;
    }

    .item-details p {
      margin: 0.25rem 0;
      color: #666;
      font-size: 0.9rem;
    }

    .item-price {
      font-weight: bold;
      color: #333;
    }

    .order-totals {
      border-top: 1px solid #e0e0e0;
      padding-top: 1rem;
    }

    .total-line {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      color: #666;
    }

    .final-total {
      font-size: 1.2rem;
      font-weight: bold;
      color: #333;
      border-top: 1px solid #e0e0e0;
      padding-top: 0.5rem;
      margin-top: 0.5rem;
    }

    .payment-info {
      background: #f8f9fa;
      padding: 1rem;
      border-radius: 6px;
      border-left: 4px solid #2563eb;
    }

    .payment-info p {
      margin: 0.5rem 0;
      color: #666;
    }

    .submit-section {
      display: flex;
      gap: 1rem;
      justify-content: space-between;
      align-items: center;
      padding-top: 1rem;
    }

    .back-btn {
      padding: 0.75rem 1.5rem;
      color: #666;
      text-decoration: none;
      border: 1px solid #ddd;
      border-radius: 6px;
      transition: all 0.2s;
    }

    .back-btn:hover {
      background: #f8f9fa;
      border-color: #999;
    }

    .place-order-btn {
      padding: 0.75rem 2rem;
      background: #10b981;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 1.1rem;
      font-weight: bold;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .place-order-btn:hover:not(:disabled) {
      background: #059669;
    }

    .place-order-btn:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      max-width: 500px;
      width: 90%;
      text-align: center;
    }

    .confirmation-header h2 {
      color: #10b981;
      margin-bottom: 1rem;
    }

    .confirmation-body {
      margin-bottom: 2rem;
    }

    .confirmation-body p {
      margin: 0.5rem 0;
      color: #666;
    }

    .continue-btn {
      padding: 0.75rem 2rem;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .continue-btn:hover {
      background: #1d4ed8;
    }

    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }

      .submit-section {
        flex-direction: column-reverse;
        gap: 1rem;
      }

      .back-btn,
      .place-order-btn {
        width: 100%;
        text-align: center;
      }

      .order-item {
        grid-template-columns: 50px 1fr;
        gap: 0.75rem;
      }

      .item-price {
        grid-column: 2;
        text-align: right;
        margin-top: 0.5rem;
      }
    }
  `]
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private cartFacade = inject(CartFacadeService);
  private orderService = inject(OrderService);
  private router = inject(Router);

  cart$: Observable<Cart> = this.cartFacade.cart$;
  cart: Cart = { items: [], total: 0, itemCount: 0 };
  processing = false;
  orderPlaced = false;
  confirmedOrder: Order | null = null;

  customer: Customer = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  };

  states = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
    'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
    'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
    'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
    'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
    'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
    'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
    'West Virginia', 'Wisconsin', 'Wyoming'
  ];

  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    // Initialize the cart from localStorage
    this.cartFacade.initializeCart();
    
    // Subscribe to cart changes
    this.cart$.pipe(takeUntil(this.destroy$))
      .subscribe(cart => {
        this.cart = cart;
        if (cart.items.length === 0) {
          // Redirect to catalog if cart is empty
          this.router.navigate(['/catalog']);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSubmit(form: NgForm): void {
    if (form.valid && !this.processing) {
      this.processing = true;

      this.orderService.createOrder(this.customer, this.cart)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (order) => {
            this.confirmedOrder = order;
            this.cartFacade.clearCart();
            this.orderPlaced = true;
            this.processing = false;
          },
          error: (error) => {
            console.error('Error placing order:', error);
            this.processing = false;
            // Handle error (show error message)
          }
        });
    }
  }

  getShippingCost(): number {
    return this.cart.total >= 500 ? 0 : 9.99;
  }

  getTax(): number {
    return this.cart.total * 0.085;
  }

  getOrderTotal(): number {
    return this.cart.total + this.getShippingCost() + this.getTax();
  }

  closeOrderConfirmation(): void {
    this.orderPlaced = false;
    this.router.navigate(['/catalog']);
  }

  continueShopping(): void {
    this.closeOrderConfirmation();
  }
}