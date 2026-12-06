import type { Page } from '@playwright/test';
import { step } from '../../../shared/step.js';
import { assertMatchingNames, assertVisible } from '../steps/ui.assertions.js';
import { BasePage } from './base.page.js';

export class ProductsPage extends BasePage {
  private readonly searchInput;
  private readonly searchButton;
  private readonly searchResultsHeading;
  private readonly productNames;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByPlaceholder('Search Product');
    // The icon-only submit button has no accessible name.
    this.searchButton = page.locator('#submit_search');
    this.searchResultsHeading = page.getByRole('heading', { name: 'Searched Products' });
    // The hover overlay repeats the visible card's markup.
    this.productNames = page.locator('.features_items .productinfo p');
  }

  @step()
  async open(): Promise<void> {
    await this.openPath('/products');
  }

  @step()
  async enterSearch(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  @step()
  async submitSearch(): Promise<void> {
    await this.searchButton.click();
  }

  @step()
  async expectSearchResults(query: string, productName: string): Promise<void> {
    await assertVisible(this.searchResultsHeading);
    await assertMatchingNames(this.productNames, query, productName);
  }
}
