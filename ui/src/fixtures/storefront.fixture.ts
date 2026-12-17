import { test as base } from '@playwright/test';
import { CartPage } from '../pages/cart.page';
import { ProductDetailsPage } from '../pages/product-details.page';
import { ProductsPage } from '../pages/products.page';
import { StorefrontSteps } from '../steps/storefront.steps';

export const test = base.extend<{ storefront: StorefrontSteps }>({
  storefront: async ({ page }, use) => {
    await use(
      new StorefrontSteps(new ProductsPage(page), new ProductDetailsPage(page), new CartPage(page)),
    );
  },
});
