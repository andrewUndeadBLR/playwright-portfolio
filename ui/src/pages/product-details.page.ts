import type { Page } from '@playwright/test';
import { step } from '../../../shared/step.js';
import { assertText, assertVisible } from '../steps/ui.assertions.js';
import { BasePage } from './base.page.js';

export class ProductDetailsPage extends BasePage {
  private readonly productTitle;
  private readonly unitPrice;
  private readonly quantityInput;
  private readonly addToCartButton;
  private readonly viewCartLink;

  constructor(page: Page) {
    super(page);
    this.productTitle = page.locator('.product-information').getByRole('heading', { level: 2 });
    this.unitPrice = page.locator('.product-information').getByText(/^Rs\.\s*[\d,]+$/).filter({ visible: true });
    this.quantityInput = page.getByRole('spinbutton');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.viewCartLink = page.locator('#cartModal').getByRole('link', { name: 'View Cart' });
  }

  @step()
  async open(productId: number): Promise<void> {
    await this.openPath(`/product_details/${productId}`);
  }

  @step()
  async expectProductName(name: string): Promise<void> {
    await assertVisible(this.productTitle);
    await assertText(this.productTitle, name);
  }

  @step()
  async readUnitPrice(): Promise<string> {
    return this.unitPrice.innerText();
  }

  @step()
  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  @step()
  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  @step()
  async viewCart(): Promise<void> {
    await this.viewCartLink.click();
  }
}
