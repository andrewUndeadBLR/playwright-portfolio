import { expect, test } from '@playwright/test';
import type { CartPage } from '../pages/cart.page';
import type { ProductDetailsPage } from '../pages/product-details.page';
import type { ProductsPage } from '../pages/products.page';
import type { CatalogProduct } from '../test-data/storefront.data';

function readRupees(text: string, source: string): number {
  const displayed = text.trim();
  expect(displayed, source + ' displays a price in rupees').toMatch(/^Rs\.\s*\d+(?:,\d{3})*$/);
  const amount = Number(displayed.replace(/^Rs\.\s*/, '').replace(/,/g, ''));
  expect(amount, source + ' shows a positive amount').toBeGreaterThan(0);
  return amount;
}

export class StorefrontSteps {
  constructor(
    private readonly products: ProductsPage,
    private readonly productDetails: ProductDetailsPage,
    private readonly cart: CartPage,
  ) {}

  async searchCatalogFor(query: string): Promise<void> {
    await test.step('Search for ' + query, async () => {
      await this.products.open();
      await this.products.enterSearch(query);
      await this.products.submitSearch();
    });
  }

  async verifySearchMatches(query: string, expectedProduct: CatalogProduct): Promise<void> {
    await this.products.expectSearchResults(query, expectedProduct.name);
  }

  async openProduct(product: CatalogProduct): Promise<void> {
    await this.productDetails.open(product.id);
    await this.productDetails.expectProductName(product.name);
  }

  async readProductPrice(): Promise<number> {
    return readRupees(await this.productDetails.readUnitPrice(), 'Product detail page');
  }

  async addOpenedProductToCart(quantity: number): Promise<void> {
    await test.step('Add ' + quantity + ' to the cart and open it', async () => {
      await this.productDetails.setQuantity(quantity);
      await this.productDetails.addToCart();
      await this.productDetails.viewCart();
    });
  }

  async verifyCartPricing(
    product: CatalogProduct,
    quantity: number,
    expectedUnitPrice: number,
  ): Promise<void> {
    await this.cart.expectQuantity(product.name, quantity);
    const cartUnitPrice = readRupees(await this.cart.readUnitPrice(product.name), 'Cart');
    expect(cartUnitPrice, 'Cart unit price matches the product detail price').toBe(
      expectedUnitPrice,
    );
    expect(readRupees(await this.cart.readLineTotal(product.name), 'Cart line total')).toBe(
      expectedUnitPrice * quantity,
    );
  }

  async attemptGuestCheckout(): Promise<void> {
    await this.cart.proceedToCheckout();
  }

  async verifyCheckoutRequiresSignIn(): Promise<void> {
    await this.cart.expectCheckoutSignInPrompt();
  }

  async verifyEmptySearch(): Promise<void> {
    await this.products.expectNoResults();
  }

  async reloadCart(): Promise<void> {
    await this.cart.reload();
  }

  async removeProduct(product: CatalogProduct): Promise<void> {
    await this.cart.remove(product.name);
  }

  async verifyQuantity(product: CatalogProduct, quantity: number): Promise<void> {
    await this.cart.expectQuantity(product.name, quantity);
  }
}
