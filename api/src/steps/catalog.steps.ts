import { expect, test } from '@playwright/test';
import { expectMatchingProducts, expectUniqueIds } from '../assertions/catalog.assertions';
import type { CatalogClient } from '../clients/catalog.client';
import { brands, catalog, failure, type Product } from '../contracts/catalog';
import {
  excludedProduct,
  missingField,
  unsupportedMethod,
  type SearchCase,
} from '../test-data/catalog.data';
import { readResponse } from '../utils/read-response';

export class CatalogSteps {
  constructor(private readonly client: CatalogClient) {}

  loadProducts(): Promise<Product[]> {
    return test.step('Read the catalog and validate product records', async () => {
      const response = await this.client.list();
      const { products } = await readResponse(response, catalog);
      expect(products.length, 'Catalog contains products').toBeGreaterThan(0);
      expectUniqueIds(products, 'Product');
      return products;
    });
  }

  async verifyBrands(): Promise<void> {
    const response = await this.client.brands();
    const result = await readResponse(response, brands);
    expectUniqueIds(result.brands, 'Brand');
  }

  async verifySearch({ query, category, sample }: SearchCase): Promise<void> {
    const products = await this.loadProducts();
    const expected = products.filter((product) => product.category.category === category);
    expect(
      expected.map((product) => product.name),
      `Control product in ${category}`,
    ).toContain(sample);
    expect(products).toContainEqual(expect.objectContaining(excludedProduct));

    await test.step(`Compare results for "${query}" with the ${category} category`, async () => {
      const matches = await this.search(query);
      expectMatchingProducts(matches, expected, query);
    });
  }

  async verifyNoMatches(query: string): Promise<void> {
    expect(await this.search(query), `No products match "${query}"`).toEqual([]);
  }

  async verifyMissingField(): Promise<void> {
    const response = await this.client.search({});
    expect(await readResponse(response, failure)).toEqual(missingField);
  }

  async verifyUnsupportedMethod(): Promise<void> {
    const response = await this.client.postProducts();
    expect(await readResponse(response, failure)).toEqual(unsupportedMethod);
  }

  private async search(query: string): Promise<Product[]> {
    const response = await this.client.search({ search_product: query });
    const { products } = await readResponse(response, catalog);
    return products;
  }
}
