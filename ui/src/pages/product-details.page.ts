import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductDetailsPage extends BasePage {
  private readonly productTitle;
  private readonly unitPrice;
  private readonly quantityInput;
  private readonly addToCartButton;
  private readonly viewCartLink;

  constructor(page: Page) {
    super(page);
    this.productTitle = page.locator('.product-information').getByRole('heading', { level: 2 });
    this.unitPrice = page
      .locator('.product-information')
      .getByText(/^Rs\.\s*[\d,]+$/)
      .filter({ visible: true });
    this.quantityInput = page.getByRole('spinbutton');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.viewCartLink = page.locator('#cartModal').getByRole('link', { name: 'View Cart' });
  }

  async open(productId: number): Promise<void> {
    await this.openPath(`/product_details/${productId}`);
  }

  async expectProductName(name: string): Promise<void> {
    await this.expectVisible(this.productTitle, `Product heading for "${name}"`);
    await this.expectText(this.productTitle, name, 'Product heading');
  }

  async readUnitPrice(): Promise<string> {
    return this.unitPrice.innerText();
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async viewCart(): Promise<void> {
    await this.viewCartLink.click();
  }
}
