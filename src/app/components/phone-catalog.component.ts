import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { PhoneService } from '../services/phone.service';
import { CartFacadeService } from '../services/cart-facade.service';
import { Phone, PhoneFilter } from '../models/phone.model';

@Component({
  selector: 'app-phone-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="catalog-container">
      <h1>Mobile Phone Store</h1>
      
      <!-- Search and Filters -->
      <div class="filters-section">
        <div class="search-box">
          <input 
            type="text" 
            placeholder="Search phones..." 
            [(ngModel)]="searchTerm"
            (input)="onSearchInput()"
            class="search-input">
        </div>
        
        <div class="filters">
          <select [(ngModel)]="selectedBrand" (change)="onFilterChange()" class="filter-select">
            <option value="">All Brands</option>
            <option *ngFor="let brand of brands" [value]="brand">{{ brand }}</option>
          </select>
          
          <select [(ngModel)]="priceRange" (change)="onFilterChange()" class="filter-select">
            <option value="">All Prices</option>
            <option value="0-500">$0 - $500</option>
            <option value="500-800">$500 - $800</option>
            <option value="800-1200">$800 - $1200</option>
            <option value="1200+">$1200+</option>
          </select>
          
          <label class="checkbox-label">
            <input type="checkbox" [(ngModel)]="showOnlyInStock" (change)="onFilterChange()">
            In Stock Only
          </label>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading">
        Loading phones...
      </div>

      <!-- Phone Grid -->
      <div *ngIf="!loading" class="phones-grid">
        <div *ngFor="let phone of filteredPhones" class="phone-card">
          <div class="phone-image">
            <img [src]="phone.image" [alt]="phone.name" />
            <div *ngIf="!phone.inStock" class="out-of-stock-badge">Out of Stock</div>
          </div>
          
          <div class="phone-info">
            <h3>{{ phone.name }}</h3>
            <p class="brand">{{ phone.brand }}</p>
            <p class="description">{{ phone.description }}</p>
            
            <div class="specs">
              <span class="spec">{{ phone.specifications.screenSize }}</span>
              <span class="spec">{{ phone.specifications.storage }}</span>
              <span class="spec">{{ phone.specifications.ram }}</span>
            </div>
            
            <div class="rating">
              <span class="stars">
                <span *ngFor="let star of getStars(phone.rating)" [class]="star">★</span>
              </span>
              <span class="rating-text">{{ phone.rating }} ({{ phone.reviews }} reviews)</span>
            </div>
            
            <div class="price">{{ phone.price | currency }}</div>
            
            <div class="color-selection" *ngIf="phone.inStock">
              <label for="color-{{ phone.id }}">Color:</label>
              <select 
                id="color-{{ phone.id }}"
                [(ngModel)]="selectedColors[phone.id]" 
                class="color-select">
                <option *ngFor="let color of phone.specifications.color" [value]="color">
                  {{ color }}
                </option>
              </select>
            </div>
            
            <button 
              *ngIf="phone.inStock"
              (click)="addToCart(phone)"
              [disabled]="!selectedColors[phone.id]"
              class="add-to-cart-btn">
              Add to Cart
            </button>
            
            <button 
              *ngIf="!phone.inStock"
              disabled
              class="out-of-stock-btn">
              Out of Stock
            </button>
          </div>
        </div>
      </div>

      <!-- No Results -->
      <div *ngIf="!loading && filteredPhones.length === 0" class="no-results">
        <h3>No phones found</h3>
        <p>Try adjusting your search or filter criteria.</p>
      </div>
    </div>
  `,
  styles: [`
    .catalog-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 1rem;
    }

    h1 {
      text-align: center;
      color: #333;
      margin-bottom: 2rem;
    }

    .filters-section {
      margin-bottom: 2rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .search-box {
      margin-bottom: 1rem;
    }

    .search-input {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
    }

    .filters {
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .filter-select {
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      background: white;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .loading {
      text-align: center;
      padding: 2rem;
      font-size: 1.2rem;
      color: #666;
    }

    .phones-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .phone-card {
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      transition: transform 0.2s, box-shadow 0.2s;
      background: white;
    }

    .phone-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    }

    .phone-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .phone-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .out-of-stock-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      background: #ff4757;
      color: white;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.8rem;
      font-weight: bold;
    }

    .phone-info {
      padding: 1rem;
    }

    .phone-info h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.1rem;
    }

    .brand {
      color: #666;
      margin: 0 0 0.5rem 0;
      font-weight: bold;
    }

    .description {
      color: #666;
      font-size: 0.9rem;
      margin: 0 0 1rem 0;
      line-height: 1.4;
    }

    .specs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }

    .spec {
      background: #f0f0f0;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.8rem;
      color: #555;
    }

    .rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .stars {
      color: #ffc107;
    }

    .star {
      font-size: 1rem;
    }

    .star.empty {
      color: #ddd;
    }

    .rating-text {
      font-size: 0.9rem;
      color: #666;
    }

    .price {
      font-size: 1.5rem;
      font-weight: bold;
      color: #2563eb;
      margin-bottom: 1rem;
    }

    .color-selection {
      margin-bottom: 1rem;
    }

    .color-selection label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: bold;
      color: #333;
    }

    .color-select {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      background: white;
    }

    .add-to-cart-btn {
      width: 100%;
      padding: 0.75rem;
      background: #10b981;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
      transition: background-color 0.2s;
      margin-bottom: 0.5rem;
    }

    .add-to-cart-btn:hover:not(:disabled) {
      background: #059669;
    }

    .add-to-cart-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .out-of-stock-btn {
      width: 100%;
      padding: 0.75rem;
      background: #6b7280;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: bold;
      cursor: not-allowed;
    }

    .no-results {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .no-results h3 {
      margin-bottom: 1rem;
    }

    @media (max-width: 768px) {
      .filters {
        flex-direction: column;
        align-items: stretch;
      }

      .filter-select {
        width: 100%;
      }

      .phones-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PhoneCatalogComponent implements OnInit, OnDestroy {
  private phoneService = inject(PhoneService);
  private cartFacade = inject(CartFacadeService);

  phones: Phone[] = [];
  filteredPhones: Phone[] = [];
  brands: string[] = [];
  loading = true;
  
  // Search and filter properties
  searchTerm = '';
  selectedBrand = '';
  priceRange = '';
  showOnlyInStock = false;
  selectedColors: { [phoneId: string]: string } = {};
  
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor() {
    // Setup search debouncing
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(searchTerm => {
        this.performSearch(searchTerm);
      });
  }

  ngOnInit(): void {
    this.loadPhones();
    this.loadBrands();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPhones(): void {
    this.loading = true;
    this.phoneService.getAllPhones()
      .pipe(takeUntil(this.destroy$))
      .subscribe(phones => {
        this.phones = phones;
        this.filteredPhones = phones;
        this.initializeSelectedColors();
        this.loading = false;
      });
  }

  loadBrands(): void {
    this.phoneService.getBrands()
      .pipe(takeUntil(this.destroy$))
      .subscribe(brands => {
        this.brands = brands;
      });
  }

  onSearchInput(): void {
    this.searchSubject.next(this.searchTerm);
  }

  performSearch(searchTerm: string): void {
    if (searchTerm.trim()) {
      this.phoneService.searchPhones(searchTerm)
        .pipe(takeUntil(this.destroy$))
        .subscribe(phones => {
          this.filteredPhones = phones;
          this.applyFilters();
        });
    } else {
      this.filteredPhones = [...this.phones];
      this.applyFilters();
    }
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    const filter: PhoneFilter = {};
    
    if (this.selectedBrand) {
      filter.brand = this.selectedBrand;
    }
    
    if (this.priceRange) {
      const [min, max] = this.parsePriceRange(this.priceRange);
      if (min !== undefined) filter.minPrice = min;
      if (max !== undefined) filter.maxPrice = max;
    }
    
    if (this.showOnlyInStock) {
      filter.inStock = true;
    }

    this.phoneService.getFilteredPhones(filter)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // If we have a search term, filter the search results instead of all phones
        const phonesToFilter = this.searchTerm.trim() ? this.filteredPhones : this.phones;
        
        this.filteredPhones = phonesToFilter.filter(phone => {
          if (filter.brand && !phone.brand.toLowerCase().includes(filter.brand.toLowerCase())) {
            return false;
          }
          if (filter.minPrice !== undefined && phone.price < filter.minPrice) {
            return false;
          }
          if (filter.maxPrice !== undefined && phone.price > filter.maxPrice) {
            return false;
          }
          if (filter.inStock !== undefined && phone.inStock !== filter.inStock) {
            return false;
          }
          return true;
        });
      });
  }

  addToCart(phone: Phone): void {
    const selectedColor = this.selectedColors[phone.id];
    if (selectedColor) {
      this.cartFacade.addToCart(phone, 1, selectedColor);
      // Optional: Show success message or animation
    }
  }

  getStars(rating: number): string[] {
    const stars: string[] = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push('full');
    }
    
    if (hasHalfStar) {
      stars.push('half');
    }
    
    while (stars.length < 5) {
      stars.push('empty');
    }
    
    return stars;
  }

  private initializeSelectedColors(): void {
    this.phones.forEach(phone => {
      if (phone.specifications.color.length > 0) {
        this.selectedColors[phone.id] = phone.specifications.color[0];
      }
    });
  }

  private parsePriceRange(range: string): [number | undefined, number | undefined] {
    switch (range) {
      case '0-500':
        return [0, 500];
      case '500-800':
        return [500, 800];
      case '800-1200':
        return [800, 1200];
      case '1200+':
        return [1200, undefined];
      default:
        return [undefined, undefined];
    }
  }
}