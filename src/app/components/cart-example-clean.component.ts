import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CartFacadeService } from '../services/cart-facade.service';
import { Cart, CartItem, Phone } from '../models/phone.model';

@Component({
  selector: 'app-cart-example',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart-example.component.html',
  styleUrls: ['./cart-example.component.scss']
})
export class CartExampleComponent implements OnInit {
  private cartFacade = inject(CartFacadeService);

  // Observable streams from the facade
  cart$: Observable<Cart> = this.cartFacade.cart$;
  cartItems$: Observable<CartItem[]> = this.cartFacade.cartItems$;
  cartTotal$: Observable<number> = this.cartFacade.cartTotal$;
  cartItemCount$: Observable<number> = this.cartFacade.cartItemCount$;
  isCartEmpty$: Observable<boolean> = this.cartFacade.isCartEmpty$;

  // Sample phones for testing
  samplePhones: Phone[] = [
    {
      id: '1',
      name: 'iPhone 15 Pro',
      brand: 'Apple',
      model: 'iPhone 15 Pro',
      price: 999.99,
      image: '',
      description: 'Latest iPhone with A17 Pro chip',
      inStock: true,
      rating: 4.8,
      reviews: 1250,
      specifications: {
        screenSize: '6.1"',
        storage: '128GB',
        ram: '8GB',
        camera: '48MP Triple Camera',
        battery: '3274mAh',
        os: 'iOS 17',
        color: ['Natural Titanium', 'Blue Titanium', 'White Titanium']
      }
    },
    {
      id: '2',
      name: 'Galaxy S24 Ultra',
      brand: 'Samsung',
      model: 'Galaxy S24 Ultra',
      price: 1199.99,
      image: '',
      description: 'Samsung flagship with S Pen',
      inStock: true,
      rating: 4.7,
      reviews: 890,
      specifications: {
        screenSize: '6.8"',
        storage: '256GB',
        ram: '12GB',
        camera: '200MP Quad Camera',
        battery: '5000mAh',
        os: 'Android 14',
        color: ['Titanium Black', 'Titanium Gray', 'Titanium Violet']
      }
    },
    {
      id: '3',
      name: 'Pixel 8 Pro',
      brand: 'Google',
      model: 'Pixel 8 Pro',
      price: 899.99,
      image: '',
      description: 'Google Pixel with advanced AI',
      inStock: true,
      rating: 4.6,
      reviews: 567,
      specifications: {
        screenSize: '6.7"',
        storage: '128GB',
        ram: '12GB',
        camera: '50MP Triple Camera',
        battery: '5050mAh',
        os: 'Android 14',
        color: ['Obsidian', 'Porcelain', 'Bay']
      }
    }
  ];

  ngOnInit(): void {
    // Initialize the cart when component loads
    this.cartFacade.initializeCart();
  }

  addToCart(phone: Phone): void {
    // Add with default color (first available color)
    const defaultColor = phone.specifications.color[0] || 'default';
    this.cartFacade.addToCart(phone, 1, defaultColor);
  }

  removeItem(phoneId: string, color: string): void {
    this.cartFacade.removeFromCart(phoneId, color);
  }

  increaseQuantity(phoneId: string, color: string, currentQuantity: number): void {
    this.cartFacade.updateQuantity(phoneId, currentQuantity + 1, color);
  }

  decreaseQuantity(phoneId: string, color: string, currentQuantity: number): void {
    if (currentQuantity > 1) {
      this.cartFacade.updateQuantity(phoneId, currentQuantity - 1, color);
    }
  }

  clearCart(): void {
    this.cartFacade.clearCart();
  }
}