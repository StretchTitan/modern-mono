import { TestBed } from '@angular/core/testing';
import { PhoneService } from '../services/phone.service';
import { PhoneFilter } from '../models/phone.model';

describe('PhoneService', () => {
  let service: PhoneService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PhoneService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAllPhones', () => {
    it('should return all phones', (done) => {
      service.getAllPhones().subscribe(phones => {
        expect(phones).toBeTruthy();
        expect(phones.length).toBeGreaterThan(0);
        expect(phones[0]).toHaveProperty('id');
        expect(phones[0]).toHaveProperty('name');
        expect(phones[0]).toHaveProperty('price');
        done();
      });
    });
  });

  describe('getPhoneById', () => {
    it('should return a phone by id', (done) => {
      service.getPhoneById('1').subscribe(phone => {
        expect(phone).toBeTruthy();
        expect(phone?.id).toBe('1');
        expect(phone?.name).toBe('iPhone 15 Pro');
        done();
      });
    });

    it('should return undefined for non-existent id', (done) => {
      service.getPhoneById('999').subscribe(phone => {
        expect(phone).toBeUndefined();
        done();
      });
    });
  });

  describe('getFilteredPhones', () => {
    it('should filter phones by brand', (done) => {
      const filter: PhoneFilter = { brand: 'Apple' };
      service.getFilteredPhones(filter).subscribe(phones => {
        expect(phones.length).toBeGreaterThan(0);
        phones.forEach(phone => {
          expect(phone.brand.toLowerCase()).toContain('apple');
        });
        done();
      });
    });

    it('should filter phones by price range', (done) => {
      const filter: PhoneFilter = { minPrice: 800, maxPrice: 1000 };
      service.getFilteredPhones(filter).subscribe(phones => {
        expect(phones.length).toBeGreaterThan(0);
        phones.forEach(phone => {
          expect(phone.price).toBeGreaterThanOrEqual(800);
          expect(phone.price).toBeLessThanOrEqual(1000);
        });
        done();
      });
    });

    it('should filter phones by stock availability', (done) => {
      const filter: PhoneFilter = { inStock: true };
      service.getFilteredPhones(filter).subscribe(phones => {
        expect(phones.length).toBeGreaterThan(0);
        phones.forEach(phone => {
          expect(phone.inStock).toBe(true);
        });
        done();
      });
    });

    it('should filter phones by minimum rating', (done) => {
      const filter: PhoneFilter = { minRating: 4.5 };
      service.getFilteredPhones(filter).subscribe(phones => {
        phones.forEach(phone => {
          expect(phone.rating).toBeGreaterThanOrEqual(4.5);
        });
        done();
      });
    });

    it('should apply multiple filters', (done) => {
      const filter: PhoneFilter = { 
        brand: 'Apple', 
        minPrice: 700,
        inStock: true 
      };
      service.getFilteredPhones(filter).subscribe(phones => {
        phones.forEach(phone => {
          expect(phone.brand.toLowerCase()).toContain('apple');
          expect(phone.price).toBeGreaterThanOrEqual(700);
          expect(phone.inStock).toBe(true);
        });
        done();
      });
    });
  });

  describe('searchPhones', () => {
    it('should search phones by name', (done) => {
      service.searchPhones('iPhone').subscribe(phones => {
        expect(phones.length).toBeGreaterThan(0);
        phones.forEach(phone => {
          expect(phone.name.toLowerCase()).toContain('iphone');
        });
        done();
      });
    });

    it('should search phones by brand', (done) => {
      service.searchPhones('Samsung').subscribe(phones => {
        expect(phones.length).toBeGreaterThan(0);
        phones.forEach(phone => {
          expect(phone.brand.toLowerCase()).toContain('samsung');
        });
        done();
      });
    });

    it('should search phones by description', (done) => {
      service.searchPhones('camera').subscribe(phones => {
        expect(phones.length).toBeGreaterThan(0);
        phones.forEach(phone => {
          expect(phone.description.toLowerCase()).toContain('camera');
        });
        done();
      });
    });

    it('should return empty array for no matches', (done) => {
      service.searchPhones('nonexistentphone').subscribe(phones => {
        expect(phones.length).toBe(0);
        done();
      });
    });
  });

  describe('getBrands', () => {
    it('should return unique brands sorted alphabetically', (done) => {
      service.getBrands().subscribe(brands => {
        expect(brands.length).toBeGreaterThan(0);
        expect(brands).toContain('Apple');
        expect(brands).toContain('Samsung');
        expect(brands).toContain('Google');
        
        // Check if sorted
        for (let i = 1; i < brands.length; i++) {
          expect(brands[i] >= brands[i - 1]).toBe(true);
        }
        done();
      });
    });
  });

  describe('getPriceRange', () => {
    it('should return correct price range', (done) => {
      service.getPriceRange().subscribe(range => {
        expect(range.min).toBeDefined();
        expect(range.max).toBeDefined();
        expect(range.min).toBeLessThan(range.max);
        expect(range.min).toBeGreaterThan(0);
        done();
      });
    });
  });
});