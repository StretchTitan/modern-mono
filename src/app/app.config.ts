import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideStore, provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { isDevMode } from '@angular/core';
import { appRoutes } from './app.routes';
import { cartFeature } from './store/cart/cart.reducer';
import { CartEffects } from './store/cart/cart.effects';
import { notificationFeature } from './store/notification/notification.reducer';
import { NotificationEffects } from './store/notification/notification.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    // NgRx Store configuration
    provideStore(),
    provideState(cartFeature),
    provideState(notificationFeature),
    provideEffects(CartEffects, NotificationEffects),
    // Store DevTools (only in development)
    provideStoreDevtools({
      maxAge: 25,
      logOnly: !isDevMode(),
      autoPause: true,
      trace: false,
      traceLimit: 75
    })
  ],
};
