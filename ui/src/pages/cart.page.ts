import type { Locator, Page } from '@playwright/test';
import { step } from '../../../shared/step.js';
import { assertAttribute, assertText, assertVisible } from '../steps/ui.assertions.js';
import { BasePage } from './base.page.js';

export class CartPage extends BasePage {
  private readonly checkoutButton;
  private readonly checkoutDialog;
  private readonly registerOrLogin;

  constructor(page: Page) {
    super(page);
    this.checkoutButton = page.getByText('Proceed To Checkout', { exact: true });
    this.checkoutDialog = page.locator('#checkoutModal');
    this.registerOrLogin = this.checkoutDialog.getByRole('link', { name: /register\s*\/\s*login/i });
  }

  private lineFor(productName: string): Locator {
    return this.page.getByRole('row').filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  @step()
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  @step()
  async expectQuantity(productName: string, quantity: number): Promise<void> {
    const row = this.lineFor(productName);
    await assertVisible(row);
    await assertText(row.locator('.cart_quantity'), String(quantity));
  }

  @step()
  async readUnitPrice(productName: string): Promise<string> {
    return this.lineFor(productName).locator('.cart_price').innerText();
  }

  @step()
  async expectLineTotal(productName: string, expectedTotal: string): Promise<void> {
    await assertText(this.lineFor(productName).locator('.cart_total'), expectedTotal);
  }

  @step()
  async expectCheckoutSignInPrompt(): Promise<void> {
    await assertVisible(this.checkoutDialog);
    await assertVisible(this.registerOrLogin);
    await assertAttribute(this.registerOrLogin, 'href', '/login');
  }
}
