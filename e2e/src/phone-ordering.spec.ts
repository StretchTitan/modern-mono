import { test, expect } from '@playwright/test';

test.describe('Phone Ordering App - Complete User Journey', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should complete full ordering workflow', async ({ page }) => {
    // 1. Verify landing on catalog page
    await expect(page).toHaveURL('/catalog');
    await expect(page.locator('h1')).toContainText('Mobile Phone Store');
    
    // 2. Verify phones are displayed
    await expect(page.locator('.phone-card')).toHaveCount(6); // Based on mock data
    
    // 3. Search for iPhone
    await page.locator('.search-input').fill('iPhone');
    await page.locator('.phone-card').first().waitFor(); // Wait for search results
    
    // 4. Verify search results
    const phoneCards = page.locator('.phone-card');
    const count = await phoneCards.count();
    expect(count).toBeGreaterThan(0);
    
    // Verify all visible phones contain "iPhone" in their name
    for (let i = 0; i < count; i++) {
      const phoneCard = phoneCards.nth(i);
      await expect(phoneCard.locator('h3')).toContainText('iPhone');
    }
    
    // 5. Clear search and add first phone to cart
    await page.locator('.search-input').clear();
    await page.locator('.phone-card').nth(5).waitFor(); // Wait for all phones to load
    
    const firstPhone = page.locator('.phone-card').first();
    const phoneName = await firstPhone.locator('h3').textContent();
    
    // Select a color and add to cart
    await firstPhone.locator('.color-select').selectOption({ index: 0 });
    await firstPhone.locator('.add-to-cart-btn').click();
    
    // 6. Verify cart badge shows item
    await expect(page.locator('.cart-badge')).toContainText('1');
    
    // 7. Add another phone to cart
    const secondPhone = page.locator('.phone-card').nth(1);
    await secondPhone.locator('.color-select').selectOption({ index: 0 });
    await secondPhone.locator('.add-to-cart-btn').click();
    
    // 8. Verify cart badge updated
    await expect(page.locator('.cart-badge')).toContainText('2');
    
    // 9. Go to cart
    await page.locator('a[routerLink="/cart"]').click();
    await expect(page).toHaveURL('/cart');
    
    // 10. Verify cart contents
    await expect(page.locator('h1')).toContainText('Shopping Cart');
    await expect(page.locator('.cart-item')).toHaveCount(2);
    
    // 11. Update quantity of first item
    const firstCartItem = page.locator('.cart-item').first();
    await firstCartItem.locator('.qty-btn').last().click(); // Increase quantity
    
    // 12. Verify cart badge updated
    await expect(page.locator('.cart-badge')).toContainText('3');
    
    // 13. Remove one item from cart
    await page.locator('.cart-item').nth(1).locator('.remove-btn').click();
    await expect(page.locator('.cart-item')).toHaveCount(1);
    
    // 14. Proceed to checkout
    await page.locator('.checkout-btn').click();
    await expect(page).toHaveURL('/checkout');
    
    // 15. Fill out customer information
    await page.locator('#firstName').fill('John');
    await page.locator('#lastName').fill('Doe');
    await page.locator('#email').fill('john.doe@example.com');
    await page.locator('#phone').fill('123-456-7890');
    
    // 16. Fill out address
    await page.locator('#street').fill('123 Main Street');
    await page.locator('#city').fill('Anytown');
    await page.locator('#state').selectOption('California');
    await page.locator('#zipCode').fill('12345');
    await page.locator('#country').selectOption('United States');
    
    // 17. Verify order summary is displayed
    await expect(page.locator('.order-item')).toHaveCount(1);
    
    // 18. Place order
    await page.locator('.place-order-btn').click();
    
    // 19. Verify order confirmation modal
    await expect(page.locator('.modal-overlay')).toBeVisible();
    await expect(page.locator('#modal-title')).toContainText('Order Placed Successfully');
    
    // Verify order details in modal
    await expect(page.locator('.confirmation-body')).toContainText('Order ID:');
    await expect(page.locator('.confirmation-body')).toContainText('Tracking Number:');
    await expect(page.locator('.confirmation-body')).toContainText('Total:');
    
    // 20. Continue shopping
    await page.locator('.continue-btn').click();
    
    // 21. Verify redirected to catalog and cart is empty
    await expect(page).toHaveURL('/catalog');
    await expect(page.locator('.cart-badge')).toBeHidden();
  });

  test('should filter phones by brand', async ({ page }) => {
    // Navigate to catalog
    await page.goto('/catalog');
    
    // Select Apple brand filter
    await page.locator('.filter-select').first().selectOption('Apple');
    await page.locator('.phone-card').first().waitFor(); // Wait for filter results
    
    // Verify only Apple phones are shown
    const phoneCards = page.locator('.phone-card');
    const count = await phoneCards.count();
    expect(count).toBeGreaterThan(0);
    
    for (let i = 0; i < count; i++) {
      const phoneCard = phoneCards.nth(i);
      await expect(phoneCard.locator('.brand')).toContainText('Apple');
    }
  });

  test('should filter phones by price range', async ({ page }) => {
    await page.goto('/catalog');
    
    // Select price range filter
    await page.locator('.filter-select').nth(1).selectOption('500-800');
    await page.locator('.phone-card').first().waitFor(); // Wait for filter results
    
    // Verify phones are within price range - check first phone only
    const firstPhone = page.locator('.phone-card').first();
    const priceText = await firstPhone.locator('.price').textContent();
    expect(priceText).toBeTruthy();
    
    if (priceText) {
      const price = parseFloat(priceText.replace(/[$,]/g, ''));
      expect(price).toBeGreaterThanOrEqual(500);
      expect(price).toBeLessThanOrEqual(800);
    }
  });

  test('should show out of stock phones correctly', async ({ page }) => {
    await page.goto('/catalog');
    
    // Look for out of stock phones
    const outOfStockCards = page.locator('.phone-card:has(.out-of-stock-badge)');
    const count = await outOfStockCards.count();
    
    if (count > 0) {
      const outOfStockCard = outOfStockCards.first();
      
      // Verify out of stock badge is visible
      await expect(outOfStockCard.locator('.out-of-stock-badge')).toBeVisible();
      await expect(outOfStockCard.locator('.out-of-stock-badge')).toContainText('Out of Stock');
      
      // Verify add to cart button is replaced with out of stock button
      await expect(outOfStockCard.locator('.out-of-stock-btn')).toBeVisible();
      await expect(outOfStockCard.locator('.out-of-stock-btn')).toContainText('Out of Stock');
      
      // Verify color selection is not shown
      await expect(outOfStockCard.locator('.color-selection')).not.toBeVisible();
    }
  });

  test('should handle form validation on checkout', async ({ page }) => {
    // Add an item to cart first
    await page.goto('/catalog');
    const firstPhone = page.locator('.phone-card').first();
    await firstPhone.locator('.color-select').selectOption({ index: 0 });
    await firstPhone.locator('.add-to-cart-btn').click();
    
    // Go to checkout
    await page.locator('a[routerLink="/checkout"]').click();
    
    // Try to submit empty form
    await page.locator('.place-order-btn').click();
    
    // Verify validation errors appear
    await expect(page.locator('.error-message')).toHaveCount(8); // All required fields
    
    // Fill out form with invalid data
    await page.locator('#email').fill('invalid-email');
    await page.locator('#phone').fill('invalid-phone');
    await page.locator('#zipCode').fill('invalid');
    
    // Verify specific validation messages
    await page.locator('#email').blur();
    await page.locator('#phone').blur();
    await page.locator('#zipCode').blur();
    
    await expect(page.locator('input#email + .error-message')).toContainText('valid email');
    await expect(page.locator('input#phone + .error-message')).toContainText('valid phone');
    await expect(page.locator('input#zipCode + .error-message')).toContainText('valid zip');
  });

  test('should calculate order totals correctly', async ({ page }) => {
    await page.goto('/catalog');
    
    // Add a specific phone to cart (iPhone 15 Pro - $999)
    const iphone = page.locator('.phone-card:has-text("iPhone 15 Pro")');
    await iphone.locator('.color-select').selectOption({ index: 0 });
    await iphone.locator('.add-to-cart-btn').click();
    
    // Go to cart
    await page.locator('a[routerLink="/cart"]').click();
    
    // Verify total calculation
    const subtotal = 999;
    const shipping = subtotal >= 500 ? 0 : 9.99;
    const tax = subtotal * 0.085;
    const total = subtotal + shipping + tax;
    
    await expect(page.locator('.summary-line:has-text("Items")')).toContainText(`$${subtotal.toFixed(2)}`);
    await expect(page.locator('.summary-line:has-text("Shipping")')).toContainText(`$${shipping.toFixed(2)}`);
    await expect(page.locator('.summary-line:has-text("Tax")')).toContainText(`$${tax.toFixed(2)}`);
    await expect(page.locator('.summary-line.total')).toContainText(`$${total.toFixed(2)}`);
  });

  test('should persist cart across page refreshes', async ({ page }) => {
    await page.goto('/catalog');
    
    // Add item to cart
    const firstPhone = page.locator('.phone-card').first();
    await firstPhone.locator('.color-select').selectOption({ index: 0 });
    await firstPhone.locator('.add-to-cart-btn').click();
    
    // Verify cart badge
    await expect(page.locator('.cart-badge')).toContainText('1');
    
    // Refresh page
    await page.reload();
    
    // Verify cart is still populated
    await expect(page.locator('.cart-badge')).toContainText('1');
    
    // Go to cart and verify item is still there
    await page.locator('a[routerLink="/cart"]').click();
    await expect(page.locator('.cart-item')).toHaveCount(1);
  });

  test('should handle empty cart navigation', async ({ page }) => {
    // Try to navigate to checkout with empty cart
    await page.goto('/checkout');
    
    // Should redirect to catalog
    await expect(page).toHaveURL('/catalog');
  });

  test('should display correct phone ratings', async ({ page }) => {
    await page.goto('/catalog');
    
    // Check star ratings are displayed correctly
    const phoneCards = page.locator('.phone-card');
    const count = await phoneCards.count();
    
    for (let i = 0; i < count; i++) {
      const phoneCard = phoneCards.nth(i);
      const starsContainer = phoneCard.locator('.stars');
      const ratingText = phoneCard.locator('.rating-text');
      
      // Verify stars and rating text are present
      await expect(starsContainer).toBeVisible();
      await expect(ratingText).toBeVisible();
      
      // Verify rating format
      const ratingContent = await ratingText.textContent();
      expect(ratingContent).toMatch(/\d\.\d \(\d+ reviews\)/);
    }
  });
});