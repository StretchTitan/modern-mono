import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil, Observable } from 'rxjs';
import { CartFacadeService } from '../services/cart-facade.service';
import { Cart } from '../models/phone.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <a routerLink="/catalog">
            📱 PhoneStore
          </a>
        </div>
        
        <nav class="nav-links">
          <a routerLink="/catalog" routerLinkActive="active">Catalog</a>
          <a routerLink="/cart" routerLinkActive="active" class="cart-link">
            🛒 Cart
            <span *ngIf="cart.itemCount > 0" class="cart-badge">{{ cart.itemCount }}</span>
          </a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .header {
      background: #2563eb;
      color: white;
      padding: 1rem 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo a {
      color: white;
      text-decoration: none;
      font-size: 1.5rem;
      font-weight: bold;
    }

    .logo a:hover {
      text-decoration: none;
    }

    .nav-links {
      display: flex;
      gap: 2rem;
      align-items: center;
    }

    .nav-links a {
      color: white;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      transition: background-color 0.2s;
      font-weight: 500;
    }

    .nav-links a:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .nav-links a.active {
      background: rgba(255, 255, 255, 0.2);
      font-weight: bold;
    }

    .cart-link {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .cart-badge {
      background: #dc2626;
      color: white;
      border-radius: 50%;
      width: 1.5rem;
      height: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: bold;
      position: absolute;
      top: -0.5rem;
      right: -0.5rem;
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 1rem;
      }

      .nav-links {
        gap: 1rem;
      }

      .logo a {
        font-size: 1.3rem;
      }
    }
  `]
})
export class HeaderComponent implements OnInit, OnDestroy {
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
}