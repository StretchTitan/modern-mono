import { TestBed } from '@angular/core/testing';
import { CartService } from '../services/cart.service';
import { Phone } from '../models/phone.model';

describe('CartService', () => {
  let service: CartService;

  const mockPhone: Phone = {
    id: '1',
    name: 'Test Phone',
    brand: 'Test Brand',
    model: 'Test Model',
    price: 100,
    image: 'test.jpg',
    description: 'Test Description',
    specifications: {
      screenSize: '6"',
      storage: '64GB',
      ram: '4GB',
      camera: '12MP',
      battery: '3000mAh',
      os: 'Test OS',
      color: ['Black', 'White']
    },
    inStock: true,
    rating: 4.5,
    reviews: 100
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
    // Clear localStorage before each test
    localStorage.removeItem('phone-cart');
    // Reset cart
    service.clearCart();
  });

  afterEach(() => {
    localStorage.removeItem('phone-cart');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('addToCart', () => {
    it('should add a phone to cart', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(1);
        expect(cart.items[0].phone.id).toBe('1');
        expect(cart.items[0].quantity).toBe(1);
        expect(cart.items[0].color).toBe('Black');
        expect(cart.total).toBe(100);
        expect(cart.itemCount).toBe(1);
        done();
      });
    });

    it('should increase quantity for existing item with same color', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.addToCart(mockPhone, 1, 'Black');
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(1);
        expect(cart.items[0].quantity).toBe(2);
        expect(cart.total).toBe(200);
        expect(cart.itemCount).toBe(2);
        done();
      });
    });

    it('should add separate item for different color', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.addToCart(mockPhone, 1, 'White');
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(2);
        expect(cart.items[0].color).toBe('Black');
        expect(cart.items[1].color).toBe('White');
        expect(cart.total).toBe(200);
        expect(cart.itemCount).toBe(2);
        done();
      });
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.removeFromCart('1', 'Black');
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(0);
        expect(cart.total).toBe(0);
        expect(cart.itemCount).toBe(0);
        done();
      });
    });

    it('should only remove item with matching phone id and color', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.addToCart(mockPhone, 1, 'White');
      service.removeFromCart('1', 'Black');
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(1);
        expect(cart.items[0].color).toBe('White');
        expect(cart.total).toBe(100);
        done();
      });
    });
  });

  describe('updateQuantity', () => {
    it('should update item quantity', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.updateQuantity('1', 'Black', 3);
      
      service.getCart().subscribe(cart => {
        expect(cart.items[0].quantity).toBe(3);
        expect(cart.total).toBe(300);
        expect(cart.itemCount).toBe(3);
        done();
      });
    });

    it('should remove item when quantity is 0', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.updateQuantity('1', 'Black', 0);
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(0);
        expect(cart.total).toBe(0);
        done();
      });
    });

    it('should remove item when quantity is negative', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.updateQuantity('1', 'Black', -1);
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(0);
        expect(cart.total).toBe(0);
        done();
      });
    });
  });

  describe('clearCart', () => {
    it('should clear all items from cart', (done) => {
      service.addToCart(mockPhone, 1, 'Black');
      service.addToCart(mockPhone, 1, 'White');
      service.clearCart();
      
      service.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(0);
        expect(cart.total).toBe(0);
        expect(cart.itemCount).toBe(0);
        done();
      });
    });
  });

  describe('helper methods', () => {
    beforeEach(() => {
      service.addToCart(mockPhone, 2, 'Black');
    });

    it('should get cart item count', () => {
      expect(service.getCartItemCount()).toBe(2);
    });

    it('should get cart total', () => {
      expect(service.getCartTotal()).toBe(200);
    });

    it('should check if item is in cart', () => {
      expect(service.isInCart('1', 'Black')).toBe(true);
      expect(service.isInCart('1', 'White')).toBe(false);
      expect(service.isInCart('2', 'Black')).toBe(false);
    });

    it('should get item quantity', () => {
      expect(service.getItemQuantity('1', 'Black')).toBe(2);
      expect(service.getItemQuantity('1', 'White')).toBe(0);
      expect(service.getItemQuantity('2', 'Black')).toBe(0);
    });
  });

  describe('localStorage persistence', () => {
    it('should save cart to localStorage', () => {
      service.addToCart(mockPhone, 1, 'Black');
      const savedCart = localStorage.getItem('phone-cart');
      expect(savedCart).toBeTruthy();
      
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        expect(parsedCart.items.length).toBe(1);
        expect(parsedCart.items[0].phone.id).toBe('1');
      }
    });

    it('should load cart from localStorage', () => {
      // Manually set localStorage
      const cartData = {
        items: [{
          phone: mockPhone,
          quantity: 2,
          color: 'Black'
        }],
        total: 200,
        itemCount: 2
      };
      localStorage.setItem('phone-cart', JSON.stringify(cartData));
      
      // Create new service instance to trigger load
      const newService = new CartService();
      
      newService.getCart().subscribe(cart => {
        expect(cart.items.length).toBe(1);
        expect(cart.items[0].quantity).toBe(2);
      });
    });
  });
});