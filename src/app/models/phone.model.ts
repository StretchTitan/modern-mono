export interface Phone {
  id: string;
  name: string;
  brand: string;
  model: string;
  price: number;
  image: string;
  description: string;
  specifications: PhoneSpecs;
  inStock: boolean;
  rating: number;
  reviews: number;
}

export interface PhoneSpecs {
  screenSize: string;
  storage: string;
  ram: string;
  camera: string;
  battery: string;
  os: string;
  color: string[];
}

export interface CartItem {
  phone: Phone;
  quantity: number;
  color: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

export interface Customer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: Address;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Order {
  id: string;
  customer: Customer;
  items: CartItem[];
  total: number;
  orderDate: Date;
  status: OrderStatus;
  trackingNumber?: string;
}

export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

export interface PhoneFilter {
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  minRating?: number;
}