import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  private readonly checkoutButton;
  private readonly checkoutDialog;
  private readonly registerOrLogin;

  constructor(page: Page) {
    super(page);
    this.checkoutButton = page.getByText('Proceed To Checkout', { exact: true });
    this.checkoutDialog = page.locator('#checkoutModal');
    this.registerOrLogin = this.checkoutDialog.getByRole('link', {
      name: /register\s*\/\s*login/i,
    });
  }

  private lineFor(productName: string): Locator {
    return this.page.getByRole('row').filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async expectQuantity(productName: string, quantity: number): Promise<void> {
    const row = this.lineFor(productName);
    await this.expectVisible(row, `Cart row for "${productName}"`);
    await this.expectText(
      row.locator('.cart_quantity'),
      String(quantity),
      `Quantity of "${productName}"`,
    );
  }

  async readUnitPrice(productName: string): Promise<string> {
    return this.lineFor(productName).locator('.cart_price').innerText();
  }

  async readLineTotal(name: string): Promise<string> {
    return this.lineFor(name).locator('.cart_total').innerText();
  }

  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async remove(name: string): Promise<void> {
    const row = this.lineFor(name);
    await row.locator('.cart_quantity_delete').click();
    await this.expectCount(row, 0, `cart row for "${name}" after removal`);
  }

  async expectCheckoutSignInPrompt(): Promise<void> {
    await this.expectVisible(this.checkoutDialog, 'Guest checkout dialog');
    await this.expectVisible(this.registerOrLogin, 'Registration or login link');
    await expect(
      this.registerOrLogin,
      'Guest checkout should link to the login page',
    ).toHaveAttribute('href', '/login');
  }
}
