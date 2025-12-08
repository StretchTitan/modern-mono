import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    redirectTo: '/catalog',
    pathMatch: 'full'
  },
  {
    path: 'catalog',
    loadComponent: () => import('./components/phone-catalog.component').then(m => m.PhoneCatalogComponent)
  },
  {
    path: 'cart',
    loadComponent: () => import('./components/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./components/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: '**',
    redirectTo: '/catalog'
  }
];
