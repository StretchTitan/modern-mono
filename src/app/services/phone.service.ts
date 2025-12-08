import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Phone, PhoneFilter } from '../models/phone.model';

@Injectable({
  providedIn: 'root'
})
export class PhoneService {
  private phones: Phone[] = [
    {
      id: '1',
      name: 'iPhone 15 Pro',
      brand: 'Apple',
      model: 'iPhone 15 Pro',
      price: 999,
      image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400',
      description: 'The latest iPhone with A17 Pro chip and titanium design.',
      specifications: {
        screenSize: '6.1"',
        storage: '128GB',
        ram: '8GB',
        camera: '48MP Pro',
        battery: '3274mAh',
        os: 'iOS 17',
        color: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium']
      },
      inStock: true,
      rating: 4.8,
      reviews: 1250
    },
    {
      id: '2',
      name: 'Samsung Galaxy S24 Ultra',
      brand: 'Samsung',
      model: 'Galaxy S24 Ultra',
      price: 1199,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
      description: 'Premium Android phone with S Pen and 200MP camera.',
      specifications: {
        screenSize: '6.8"',
        storage: '256GB',
        ram: '12GB',
        camera: '200MP',
        battery: '5000mAh',
        os: 'Android 14',
        color: ['Titanium Gray', 'Titanium Black', 'Titanium Violet', 'Titanium Yellow']
      },
      inStock: true,
      rating: 4.7,
      reviews: 980
    },
    {
      id: '3',
      name: 'Google Pixel 8 Pro',
      brand: 'Google',
      model: 'Pixel 8 Pro',
      price: 899,
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400',
      description: 'AI-powered photography with pure Android experience.',
      specifications: {
        screenSize: '6.7"',
        storage: '128GB',
        ram: '12GB',
        camera: '50MP',
        battery: '5050mAh',
        os: 'Android 14',
        color: ['Obsidian', 'Porcelain', 'Bay']
      },
      inStock: true,
      rating: 4.6,
      reviews: 765
    },
    {
      id: '4',
      name: 'OnePlus 12',
      brand: 'OnePlus',
      model: 'OnePlus 12',
      price: 799,
      image: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400',
      description: 'Flagship performance with OxygenOS and fast charging.',
      specifications: {
        screenSize: '6.82"',
        storage: '256GB',
        ram: '16GB',
        camera: '50MP',
        battery: '5400mAh',
        os: 'Android 14',
        color: ['Silky Black', 'Flowy Emerald', 'Pale Green']
      },
      inStock: true,
      rating: 4.5,
      reviews: 456
    },
    {
      id: '5',
      name: 'iPhone 15',
      brand: 'Apple',
      model: 'iPhone 15',
      price: 799,
      image: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400',
      description: 'The standard iPhone with USB-C and Dynamic Island.',
      specifications: {
        screenSize: '6.1"',
        storage: '128GB',
        ram: '6GB',
        camera: '48MP',
        battery: '3349mAh',
        os: 'iOS 17',
        color: ['Pink', 'Yellow', 'Green', 'Blue', 'Black']
      },
      inStock: true,
      rating: 4.7,
      reviews: 2100
    },
    {
      id: '6',
      name: 'Xiaomi 14 Ultra',
      brand: 'Xiaomi',
      model: '14 Ultra',
      price: 699,
      image: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400',
      description: 'Leica-powered camera system with flagship Snapdragon 8 Gen 3.',
      specifications: {
        screenSize: '6.73"',
        storage: '512GB',
        ram: '16GB',
        camera: '50MP Leica',
        battery: '5300mAh',
        os: 'Android 14',
        color: ['Black', 'White', 'Blue']
      },
      inStock: false,
      rating: 4.4,
      reviews: 234
    }
  ];

  getAllPhones(): Observable<Phone[]> {
    return of(this.phones).pipe(delay(500));
  }

  getPhoneById(id: string): Observable<Phone | undefined> {
    const phone = this.phones.find(p => p.id === id);
    return of(phone).pipe(delay(300));
  }

  getFilteredPhones(filter: PhoneFilter): Observable<Phone[]> {
    let filteredPhones = this.phones;

    if (filter.brand) {
      filteredPhones = filteredPhones.filter(phone => 
        phone.brand.toLowerCase().includes(filter.brand.toLowerCase())
      );
    }

    if (filter.minPrice !== undefined) {
      filteredPhones = filteredPhones.filter(phone => phone.price >= filter.minPrice);
    }

    if (filter.maxPrice !== undefined) {
      filteredPhones = filteredPhones.filter(phone => phone.price <= filter.maxPrice);
    }

    if (filter.inStock !== undefined) {
      filteredPhones = filteredPhones.filter(phone => phone.inStock === filter.inStock);
    }

    if (filter.minRating !== undefined) {
      filteredPhones = filteredPhones.filter(phone => phone.rating >= filter.minRating);
    }

    return of(filteredPhones).pipe(delay(500));
  }

  searchPhones(searchTerm: string): Observable<Phone[]> {
    const filtered = this.phones.filter(phone =>
      phone.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phone.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phone.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return of(filtered).pipe(delay(500));
  }

  getBrands(): Observable<string[]> {
    const brands = [...new Set(this.phones.map(phone => phone.brand))].sort();
    return of(brands);
  }

  getPriceRange(): Observable<{ min: number; max: number }> {
    const prices = this.phones.map(phone => phone.price);
    return of({
      min: Math.min(...prices),
      max: Math.max(...prices)
    });
  }
}