import { test as base } from '@playwright/test';
import { CartPage } from '../pages/cart.page.js';
import { ProductDetailsPage } from '../pages/product-details.page.js';
import { ProductsPage } from '../pages/products.page.js';
import { StorefrontSteps } from '../steps/storefront.steps.js';

export const test = base.extend<{ storefront: StorefrontSteps }>({
  storefront: async ({ page }, use) => {
    await use(new StorefrontSteps(new ProductsPage(page), new ProductDetailsPage(page), new CartPage(page)));
  },
});

export const guestTest = test.extend({
  storageState: { cookies: [], origins: [] },
});
