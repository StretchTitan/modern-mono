import { TestBed } from '@angular/core/testing';
import { OrderService } from '../services/order.service';
import { Customer, Cart, OrderStatus } from '../models/phone.model';

describe('OrderService', () => {
  let service: OrderService;

  const mockCustomer: Customer = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '123-456-7890',
    address: {
      street: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zipCode: '12345',
      country: 'United States'
    }
  };

  const mockCart: Cart = {
    items: [{
      phone: {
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
          color: ['Black']
        },
        inStock: true,
        rating: 4.5,
        reviews: 100
      },
      quantity: 2,
      color: 'Black'
    }],
    total: 200,
    itemCount: 2
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OrderService);
    localStorage.removeItem('phone-orders');
  });

  afterEach(() => {
    localStorage.removeItem('phone-orders');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('createOrder', () => {
    it('should create a new order', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order => {
        expect(order).toBeTruthy();
        expect(order.id).toBeTruthy();
        expect(order.customer).toEqual(mockCustomer);
        expect(order.items).toEqual(mockCart.items);
        expect(order.total).toBe(mockCart.total);
        expect(order.status).toBe(OrderStatus.PENDING);
        expect(order.trackingNumber).toBeTruthy();
        expect(order.orderDate).toBeInstanceOf(Date);
        done();
      });
    });

    it('should generate unique order IDs', (done) => {
      let firstOrderId: string;
      
      service.createOrder(mockCustomer, mockCart).subscribe(order1 => {
        firstOrderId = order1.id;
        
        service.createOrder(mockCustomer, mockCart).subscribe(order2 => {
          expect(order2.id).not.toBe(firstOrderId);
          expect(order2.id).toBeTruthy();
          done();
        });
      });
    });

    it('should generate tracking numbers', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order => {
        expect(order.trackingNumber).toBeTruthy();
        expect(order.trackingNumber?.startsWith('TRK')).toBe(true);
        expect(order.trackingNumber?.length).toBeGreaterThan(3);
        done();
      });
    });
  });

  describe('getOrder', () => {
    it('should retrieve an existing order', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(createdOrder => {
        service.getOrder(createdOrder.id).subscribe(retrievedOrder => {
          expect(retrievedOrder).toBeTruthy();
          expect(retrievedOrder?.id).toBe(createdOrder.id);
          expect(retrievedOrder?.customer.email).toBe(mockCustomer.email);
          done();
        });
      });
    });

    it('should return undefined for non-existent order', (done) => {
      service.getOrder('non-existent-id').subscribe(order => {
        expect(order).toBeUndefined();
        done();
      });
    });
  });

  describe('getAllOrders', () => {
    it('should return all orders', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order1 => {
        service.createOrder(mockCustomer, mockCart).subscribe(order2 => {
          service.getAllOrders().subscribe(orders => {
            expect(orders.length).toBe(2);
            expect(orders.some(o => o.id === order1.id)).toBe(true);
            expect(orders.some(o => o.id === order2.id)).toBe(true);
            done();
          });
        });
      });
    });

    it('should return empty array when no orders exist', (done) => {
      service.getAllOrders().subscribe(orders => {
        expect(orders.length).toBe(0);
        done();
      });
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order => {
        service.updateOrderStatus(order.id, OrderStatus.PROCESSING).subscribe(success => {
          expect(success).toBe(true);
          
          service.getOrder(order.id).subscribe(updatedOrder => {
            expect(updatedOrder?.status).toBe(OrderStatus.PROCESSING);
            done();
          });
        });
      });
    });

    it('should return false for non-existent order', (done) => {
      service.updateOrderStatus('non-existent-id', OrderStatus.PROCESSING).subscribe(success => {
        expect(success).toBe(false);
        done();
      });
    });

    it('should handle all order statuses', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order => {
        const statuses = [
          OrderStatus.PROCESSING,
          OrderStatus.SHIPPED,
          OrderStatus.DELIVERED,
          OrderStatus.CANCELLED
        ];
        
        let completed = 0;
        
        statuses.forEach(status => {
          service.updateOrderStatus(order.id, status).subscribe(success => {
            expect(success).toBe(true);
            completed++;
            
            if (completed === statuses.length) {
              service.getOrder(order.id).subscribe(finalOrder => {
                expect(finalOrder?.status).toBe(OrderStatus.CANCELLED);
                done();
              });
            }
          });
        });
      });
    });
  });

  describe('localStorage persistence', () => {
    it('should persist orders to localStorage', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order => {
        const savedOrders = localStorage.getItem('phone-orders');
        expect(savedOrders).toBeTruthy();
        
        if (savedOrders) {
          const parsedOrders = JSON.parse(savedOrders);
          expect(Array.isArray(parsedOrders)).toBe(true);
          expect(parsedOrders.length).toBe(1);
          expect(parsedOrders[0].id).toBe(order.id);
        }
        done();
      });
    });

    it('should load orders from localStorage', () => {
      const orderData = {
        id: 'test-order-1',
        customer: mockCustomer,
        items: mockCart.items,
        total: mockCart.total,
        orderDate: new Date().toISOString(),
        status: OrderStatus.PENDING,
        trackingNumber: 'TRK123'
      };
      
      localStorage.setItem('phone-orders', JSON.stringify([orderData]));
      
      // Create new service instance to trigger load
      const newService = new OrderService();
      
      newService.getAllOrders().subscribe(orders => {
        expect(orders.length).toBe(1);
        expect(orders[0].id).toBe('test-order-1');
        expect(orders[0].orderDate).toBeInstanceOf(Date);
      });
    });
  });

  describe('order ID generation', () => {
    it('should generate order IDs with correct format', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order => {
        expect(order.id).toMatch(/^ORD-[A-Z0-9]+-[A-Z0-9]+$/);
        expect(order.id.startsWith('ORD-')).toBe(true);
        done();
      });
    });
  });

  describe('tracking number generation', () => {
    it('should generate tracking numbers with correct format', (done) => {
      service.createOrder(mockCustomer, mockCart).subscribe(order => {
        expect(order.trackingNumber).toMatch(/^TRK[A-Z0-9]+$/);
        expect(order.trackingNumber?.startsWith('TRK')).toBe(true);
        expect(order.trackingNumber?.length).toBe(13); // TRK + 10 characters
        done();
      });
    });
  });
});