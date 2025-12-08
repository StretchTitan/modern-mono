import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HeaderComponent } from '../components/header.component';
import { CartFacadeService } from '../services/cart-facade.service';
import { Cart } from '../models/phone.model';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let cartFacade: CartFacadeService;

  const mockCart: Cart = {
    items: [],
    total: 0,
    itemCount: 0
  };

  beforeEach(async () => {
    const cartFacadeSpy = jasmine.createSpyObj('CartFacadeService', ['initializeCart']);
    Object.defineProperty(cartFacadeSpy, 'cart$', {
      get: jasmine.createSpy('cart$').and.returnValue(of(mockCart))
    });
    Object.defineProperty(cartFacadeSpy, 'cartItemCount$', {
      get: jasmine.createSpy('cartItemCount$').and.returnValue(of(0))
    });

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        { provide: CartFacadeService, useValue: cartFacadeSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    cartFacade = TestBed.inject(CartFacadeService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize cart on ngOnInit', () => {
    const cartWithItems: Cart = {
      items: [],
      total: 150,
      itemCount: 3
    };
    
    (Object.getOwnPropertyDescriptor(cartFacade, 'cart$')?.get as jasmine.Spy)
      ?.and.returnValue(of(cartWithItems));

    component.ngOnInit();

    expect(cartFacade.initializeCart).toHaveBeenCalled();
  });

  it('should display cart item count when items exist', () => {
    const cartWithItems: Cart = {
      items: [],
      total: 150,
      itemCount: 3
    };
    
    (Object.getOwnPropertyDescriptor(cartFacade, 'cart$')?.get as jasmine.Spy)
      ?.and.returnValue(of(cartWithItems));
    
    component.ngOnInit();
    fixture.detectChanges();

    const cartBadge = fixture.nativeElement.querySelector('.cart-badge');
    expect(cartBadge).toBeTruthy();
    expect(cartBadge.textContent.trim()).toBe('3');
  });

  it('should not display cart badge when cart is empty', () => {
    (Object.getOwnPropertyDescriptor(cartFacade, 'cart$')?.get as jasmine.Spy)
      ?.and.returnValue(of(mockCart));
    
    component.ngOnInit();
    fixture.detectChanges();

    const cartBadge = fixture.nativeElement.querySelector('.cart-badge');
    expect(cartBadge).toBeFalsy();
  });

  it('should display navigation links', () => {
    fixture.detectChanges();

    const catalogLink = fixture.nativeElement.querySelector('a[routerLink="/catalog"]');
    const cartLink = fixture.nativeElement.querySelector('a[routerLink="/cart"]');
    
    expect(catalogLink).toBeTruthy();
    expect(cartLink).toBeTruthy();
    expect(catalogLink.textContent.trim()).toBe('Catalog');
    expect(cartLink.textContent.trim()).toContain('Cart');
  });

  it('should display logo with correct link', () => {
    fixture.detectChanges();

    const logoLink = fixture.nativeElement.querySelector('.logo a');
    expect(logoLink).toBeTruthy();
    expect(logoLink.getAttribute('routerLink')).toBe('/catalog');
    expect(logoLink.textContent.trim()).toBe('📱 PhoneStore');
  });

  it('should clean up subscription on destroy', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });
});