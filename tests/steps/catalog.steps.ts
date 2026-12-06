import { expect, test } from '@playwright/test';
import type { CatalogClient, CatalogResult } from '../api/catalog.client';

export class CatalogSteps {
  constructor(private readonly catalog: CatalogClient) {}

  async verifyProductsList() {
    await test.step('List products and verify the catalog data contract', async () => {
      const result = await this.catalog.list();
      expect(result.httpStatus).toBe(200);
      expect(result.body.responseCode).toBe(200);
      this.verifyProducts(result.body.products);
    });
  }

  async verifySearchFindsTshirts() {
    await test.step('Search for tshirt and verify the results belong to the catalog', async () => {
      const catalog = await this.catalog.list();
      expect(catalog.httpStatus).toBe(200);
      expect(catalog.body.responseCode).toBe(200);
      this.verifyProducts(catalog.body.products);

      const result = await this.catalog.search('tshirt');
      expect(result.httpStatus).toBe(200);
      expect(result.body.responseCode).toBe(200);
      this.verifyProducts(result.body.products);
      expect(result.body.products).toEqual(expect.arrayContaining([
        expect.objectContaining({ name: 'Men Tshirt' }),
      ]));

      const catalogIds = new Set(catalog.body.products?.map(({ id }) => id));
      for (const product of result.body.products ?? []) {
        expect(catalogIds.has(product.id), `Product ID ${product.id} exists in the catalog`).toBe(true);
      }
    });
  }

  async verifyMissingSearchIsRejected() {
    await test.step('Omit the search field and verify the application-level error', async () => {
      const result = await this.catalog.search();
      expect(result.httpStatus, 'The practice API transports its error envelope via HTTP 200').toBe(200);
      expect(result.body.responseCode).toBe(400);
      expect(result.body.message).toBe('Bad request, search_product parameter is missing in POST request.');
      expect(result.body.products).toBeUndefined();
    });
  }

  private verifyProducts(products: CatalogResult['body']['products']) {
    expect(products).toEqual(expect.any(Array));
    expect(products?.length).toBeGreaterThan(0);
    const ids = new Set<number>();
    for (const product of products ?? []) {
      expect(product).toMatchObject({
        id: expect.any(Number),
        name: expect.stringMatching(/\S/),
        price: expect.stringMatching(/^Rs\.\s+\d/),
        brand: expect.stringMatching(/\S/),
        category: {
          category: expect.stringMatching(/\S/),
          usertype: { usertype: expect.stringMatching(/\S/) },
        },
      });
      expect(Number.isInteger(product.id) && product.id > 0).toBe(true);
      expect(ids.has(product.id), `Product ID ${product.id} is unique`).toBe(false);
      ids.add(product.id);
    }
  }
}
