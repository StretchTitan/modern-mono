import { cartFeature } from './cart/cart.reducer';

// Export feature states
export { cartFeature };

// Export selectors
export * from './cart/cart.selectors';

// Export actions
export * from './cart/cart.actions';

// Export effects
export * from './cart/cart.effects';

// Store configuration
export const storeConfig = {
  features: [cartFeature],
  effects: []
};