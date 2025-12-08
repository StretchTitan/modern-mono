# NgRx Cart Migration Guide

This guide explains how to migrate from the existing BehaviorSubject-based cart service to the new NgRx-powered cart system.

## Migration Overview

The migration involves:
1. **Installing NgRx packages** (currently missing - see Installation section)
2. **Replacing direct cart service usage** with the cart facade
3. **Updating component injection patterns** 
4. **Initializing the cart store** in your app

## Installation Requirements

First, install the required NgRx packages:

```bash
npm install @ngrx/store @ngrx/effects @ngrx/store-devtools
```

## Architecture Changes

### Before (Old CartService)
```typescript
@Injectable({ providedIn: 'root' })
export class CartService {
  private cartSubject = new BehaviorSubject<Cart>(initialCart);
  cart$ = this.cartSubject.asObservable();
  
  addToCart(phone: Phone, quantity = 1, color = 'default') {
    // Direct state mutation
    const currentCart = this.cartSubject.value;
    // ... update logic
    this.cartSubject.next(updatedCart);
  }
}
```

### After (NgRx + Facade)
```typescript
@Injectable({ providedIn: 'root' })
export class CartFacadeService {
  private store = inject(Store);
  
  readonly cart$ = this.store.select(selectCart);
  
  addToCart(phone: Phone, quantity = 1, color = 'default') {
    // Dispatch action to store
    this.store.dispatch(CartActions.addItem({ phone, quantity, color }));
  }
}
```

## Component Migration Examples

### 1. Basic Component Migration

**Before:**
```typescript
export class ProductComponent {
  private cartService = inject(CartService);
  
  cart$ = this.cartService.cart$;
  
  addToCart(phone: Phone) {
    this.cartService.addToCart(phone);
  }
}
```

**After:**
```typescript
export class ProductComponent implements OnInit {
  private cartFacade = inject(CartFacadeService);
  
  cart$ = this.cartFacade.cart$;
  
  ngOnInit() {
    this.cartFacade.initializeCart(); // Initialize from localStorage
  }
  
  addToCart(phone: Phone) {
    this.cartFacade.addToCart(phone);
  }
}
```

### 2. Cart Display Component Migration

**Before:**
```typescript
export class CartComponent {
  private cartService = inject(CartService);
  
  cartItems$ = this.cartService.cart$.pipe(
    map(cart => cart.items)
  );
  
  removeItem(phoneId: string, color: string) {
    this.cartService.removeFromCart(phoneId, color);
  }
}
```

**After:**
```typescript
export class CartComponent implements OnInit {
  private cartFacade = inject(CartFacadeService);
  
  cartItems$ = this.cartFacade.cartItems$;
  cartTotal$ = this.cartFacade.cartTotal$;
  cartItemCount$ = this.cartFacade.cartItemCount$;
  
  ngOnInit() {
    this.cartFacade.initializeCart();
  }
  
  removeItem(phoneId: string, color: string) {
    this.cartFacade.removeFromCart(phoneId, color);
  }
}
```

## API Mapping

### Direct Method Replacements

| Old CartService Method | New CartFacadeService Method | Notes |
|----------------------|----------------------------|--------|
| `addToCart()` | `addToCart()` | Same signature |
| `removeFromCart()` | `removeFromCart()` | Same signature |
| `updateQuantity()` | `updateQuantity()` | Same signature |
| `clearCart()` | `clearCart()` | Same signature |
| `cart$` | `cart$` | Same observable |
| N/A | `cartItems$` | New: Direct items observable |
| N/A | `cartTotal$` | New: Direct total observable |
| N/A | `cartItemCount$` | New: Direct count observable |
| N/A | `initializeCart()` | **New: Required for initialization** |

### New Convenience Methods

The facade provides additional helper methods:

```typescript
// Check if cart is empty
isCartEmpty$: Observable<boolean>

// Check if specific item is in cart
isItemInCart(phoneId: string, color?: string): Observable<boolean>

// Get quantity of specific item
getItemQuantity(phoneId: string, color?: string): Observable<number>

// Get snapshot of current cart (Promise-based)
getCurrentCart(): Promise<Cart>
```

## Benefits of Migration

### 1. **Predictable State Management**
- All state changes go through actions and reducers
- Easy to trace state changes with Redux DevTools
- Immutable state updates prevent accidental mutations

### 2. **Better Testing**
- Actions and reducers are pure functions
- Easy to test state changes in isolation
- Effects can be tested separately

### 3. **Enhanced Developer Experience**
- Redux DevTools for debugging
- Time-travel debugging
- Action replay and state inspection

### 4. **Scalability**
- Clear separation of concerns
- Easy to add new features (wishlists, favorites, etc.)
- Consistent patterns across the application

## Error Handling

The NgRx implementation includes comprehensive error handling:

```typescript
// Actions include success/failure variants
CartActions.addItem()           // Triggers the operation
CartActions.addItemSuccess()    // Operation succeeded
CartActions.addItemFailure()    // Operation failed

// Error state is tracked in the store
interface CartState {
  cart: Cart;
  loading: boolean;
  error: string | null;  // Track errors
}
```

## Local Storage Persistence

The NgRx implementation automatically handles localStorage:

- **Loading**: Cart is loaded from localStorage on app initialization
- **Saving**: Cart is automatically saved after each successful operation
- **Error Recovery**: Graceful handling of localStorage errors

## Migration Checklist

- [ ] Install NgRx packages
- [ ] Import NgRx providers in `app.config.ts`
- [ ] Replace `CartService` injections with `CartFacadeService`
- [ ] Add `initializeCart()` calls in root components
- [ ] Update templates to use new observables (optional optimization)
- [ ] Remove old `CartService` (after migration complete)
- [ ] Test cart functionality thoroughly
- [ ] Enable Redux DevTools for debugging

## Example App Integration

See `cart-example-clean.component.ts` for a complete working example that demonstrates:
- Cart initialization
- Adding/removing items
- Quantity updates
- Real-time cart totals
- Error handling

## Troubleshooting

### Common Issues:

1. **"Store not initialized"**: Make sure `provideStore()` is in your app config
2. **"Actions not working"**: Verify effects are registered with `provideEffects(CartEffects)`
3. **"Cart not persisting"**: Check browser localStorage permissions
4. **"NgRx packages not found"**: Install packages with `npm install @ngrx/store @ngrx/effects @ngrx/store-devtools`

### Debug Tools:

- Install Redux DevTools browser extension
- Check console for NgRx action logs
- Use `store.select()` to inspect state values