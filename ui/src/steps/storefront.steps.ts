import { expect } from '@playwright/test';
import { step } from '../../../shared/step.js';
import type { CartPage } from '../pages/cart.page.js';
import type { ProductDetailsPage } from '../pages/product-details.page.js';
import type { ProductsPage } from '../pages/products.page.js';
import type { CatalogProduct } from '../test-data/storefront.data.js';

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
  async addProductToCart(product: CatalogProduct, quantity: number): Promise<void> {
    await this.productDetails.open(product.id);
    await this.productDetails.expectProductName(product.name);
    await this.productDetails.setQuantity(quantity);
    await this.productDetails.addToCart();
    await this.productDetails.viewCart();
  }

  @step()
  async verifyCartQuantityAndTotal(product: CatalogProduct, quantity: number): Promise<void> {
    await this.cart.expectQuantity(product.name, quantity);
    const displayedPrice = (await this.cart.readUnitPrice(product.name)).trim();
    expect(displayedPrice).toMatch(/^Rs\.\s*[\d,]+$/);
    const unitPrice = Number(displayedPrice.replace(/^Rs\.\s*/, '').replace(/,/g, ''));
    expect(unitPrice).toBeGreaterThan(0);
    await this.cart.expectLineTotal(product.name, `Rs. ${unitPrice * quantity}`);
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
