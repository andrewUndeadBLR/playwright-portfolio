import { expect, type Locator, type Page } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  protected async expectVisible(
    locator: Locator,
    subject: string,
    timeout?: number,
  ): Promise<void> {
    await expect(locator, `${subject} should be visible`).toBeVisible({ timeout });
  }

  protected async expectCount(
    locator: Locator,
    count: number,
    subject: string,
    timeout?: number,
  ): Promise<void> {
    await expect(locator, `Expected ${count} matches for ${subject}`).toHaveCount(count, {
      timeout,
    });
  }

  protected async expectText(
    locator: Locator,
    text: string | RegExp,
    subject: string,
    timeout?: number,
  ): Promise<void> {
    await expect(locator, `${subject} should match ${text}`).toHaveText(text, { timeout });
  }

  protected async openPath(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
