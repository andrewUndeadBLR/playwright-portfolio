import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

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

  async open(): Promise<void> {
    await this.openPath('/products');
  }

  async enterSearch(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async submitSearch(): Promise<void> {
    await this.searchButton.click();
  }

  async expectSearchResults(query: string, productName: string): Promise<void> {
    await this.expectVisible(this.searchResultsHeading, 'Search results heading');

    const match = this.productNames.and(this.page.getByText(productName, { exact: true }));
    await this.expectCount(match, 1, `product card for "${productName}"`);
    await this.expectVisible(match, `Product card for "${productName}"`);
    await this.expectCount(
      this.productNames.filter({ hasNotText: query }),
      0,
      `products unrelated to "${query}"`,
    );
  }

  async expectNoResults(): Promise<void> {
    await this.expectVisible(this.searchResultsHeading, 'Search results heading');
    await this.expectCount(this.productNames, 0, 'product cards for an unknown name');
  }
}
