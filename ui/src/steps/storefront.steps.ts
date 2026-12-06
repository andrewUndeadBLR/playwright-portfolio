import { expect } from '@playwright/test';
import { step } from '../../../shared/step.js';
import type { CartPage } from '../pages/cart.page.js';
import type { ProductDetailsPage } from '../pages/product-details.page.js';
import type { ProductsPage } from '../pages/products.page.js';
import type { CatalogProduct } from '../test-data/storefront.data.js';

function readRupees(text: string, source: string): number {
  const displayed = text.trim();
  expect(displayed, source + ' displays a price in rupees').toMatch(/^Rs\.\s*\d+(?:,\d{3})*$/);
  const amount = Number(displayed.replace(/^Rs\.\s*/, '').replace(/,/g, ''));
  expect(amount, source + ' shows a positive unit price').toBeGreaterThan(0);
  return amount;
}

export class StorefrontSteps {
  constructor(
    private readonly products: ProductsPage,
    private readonly productDetails: ProductDetailsPage,
    private readonly cart: CartPage,
  ) {}

  @step()
  async searchCatalogFor(query: string): Promise<void> {
    await this.products.open();
    await this.products.enterSearch(query);
    await this.products.submitSearch();
  }

  @step()
  async verifySearchMatches(query: string, expectedProduct: CatalogProduct): Promise<void> {
    await this.products.expectSearchResults(query, expectedProduct.name);
  }

  @step()
  async openProduct(product: CatalogProduct): Promise<void> {
    await this.productDetails.open(product.id);
    await this.productDetails.expectProductName(product.name);
  }

  @step()
  async readProductPrice(): Promise<number> {
    return readRupees(await this.productDetails.readUnitPrice(), 'Product detail page');
  }

  @step()
  async addOpenedProductToCart(quantity: number): Promise<void> {
    await this.productDetails.setQuantity(quantity);
    await this.productDetails.addToCart();
    await this.productDetails.viewCart();
  }

  @step()
  async verifyCartPricing(product: CatalogProduct, quantity: number, expectedUnitPrice: number): Promise<void> {
    await this.cart.expectQuantity(product.name, quantity);
    const cartUnitPrice = readRupees(await this.cart.readUnitPrice(product.name), 'Cart');
    expect(cartUnitPrice, 'Cart unit price matches the product detail price').toBe(expectedUnitPrice);
    await this.cart.expectLineTotal(product.name, 'Rs. ' + expectedUnitPrice * quantity);
  }

  @step()
  async attemptGuestCheckout(): Promise<void> {
    await this.cart.proceedToCheckout();
  }

  @step()
  async verifyCheckoutRequiresSignIn(): Promise<void> {
    await this.cart.expectCheckoutSignInPrompt();
  }
}
