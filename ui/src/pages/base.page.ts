import type { Page } from '@playwright/test';
import { step } from '../../../shared/step.js';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  @step()
  protected async openPath(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }
}
