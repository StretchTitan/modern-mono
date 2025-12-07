import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Order, Customer, Cart, OrderStatus } from '../models/phone.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orders: Order[] = [];

  createOrder(customer: Customer, cart: Cart): Observable<Order> {
    const order: Order = {
      id: this.generateOrderId(),
      customer,
      items: [...cart.items],
      total: cart.total,
      orderDate: new Date(),
      status: OrderStatus.PENDING,
      trackingNumber: this.generateTrackingNumber()
    };

    this.orders.push(order);
    this.saveOrdersToStorage();

    return of(order).pipe(delay(1000));
  }

  getOrder(orderId: string): Observable<Order | undefined> {
    const order = this.orders.find(o => o.id === orderId);
    return of(order).pipe(delay(500));
  }

  getAllOrders(): Observable<Order[]> {
    return of([...this.orders]).pipe(delay(500));
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Observable<boolean> {
    const order = this.orders.find(o => o.id === orderId);
    if (order) {
      order.status = status;
      this.saveOrdersToStorage();
      return of(true).pipe(delay(500));
    }
    return of(false).pipe(delay(500));
  }

  private generateOrderId(): string {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 7);
    return `ORD-${timestamp}-${randomStr}`.toUpperCase();
  }

  private generateTrackingNumber(): string {
    const randomStr = Math.random().toString(36).substring(2, 12).toUpperCase();
    return `TRK${randomStr}`;
  }

  private saveOrdersToStorage(): void {
    try {
      localStorage.setItem('phone-orders', JSON.stringify(this.orders));
    } catch (error) {
      console.warn('Failed to save orders to localStorage:', error);
    }
  }

  private loadOrdersFromStorage(): void {
    try {
      const savedOrders = localStorage.getItem('phone-orders');
      if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders) as Order[];
        this.orders = parsedOrders.map((order) => ({
          ...order,
          orderDate: new Date(order.orderDate)
        }));
      }
    } catch (error) {
      console.warn('Failed to load orders from localStorage:', error);
      this.orders = [];
    }
  }

  constructor() {
    this.loadOrdersFromStorage();
  }
}