import { expect, type APIResponse } from '@playwright/test';
import { step } from '../../../shared/step';
import type { CatalogClient } from '../clients/catalog.client';
import type {
  CatalogErrorBody,
  CatalogSearchCase,
  CatalogSearchForm,
  CatalogSuccessBody,
  CatalogSuccessContract,
  MissingCatalogSearchCase,
  Product,
} from '../test-data/catalog.data';

export class CatalogSteps {
  constructor(private readonly catalog: CatalogClient) {}

  @step()
  async verifyProductsList(expected: CatalogSuccessContract): Promise<void> {
    const response = await this.catalog.list();
    await this.verifySuccessfulCatalogResponse(response, expected);
  }

  @step()
  async loadCatalogWithControlProduct(
    expected: CatalogSuccessContract,
    controlProduct: CatalogSearchCase['nonMatchingProduct'],
  ): Promise<Product[]> {
    const response = await this.catalog.list();
    const products = await this.verifySuccessfulCatalogResponse(response, expected);
    expect(products, `Unfiltered catalog includes ${controlProduct.name} (ID ${controlProduct.id})`)
      .toEqual(expect.arrayContaining([expect.objectContaining(controlProduct)]));
    return products;
  }

  @step()
  async searchProducts(form: CatalogSearchForm): Promise<APIResponse> {
    return this.catalog.search(form);
  }

  @step()
  async verifySearchResults(
    response: APIResponse,
    referenceCatalog: readonly Product[],
    data: Pick<CatalogSearchCase, 'expected' | 'nonMatchingProduct'>,
  ): Promise<void> {
    const matches = await this.verifySuccessfulCatalogResponse(response, data.expected);
    const { id: nonMatchingId, name: nonMatchingName } = data.nonMatchingProduct;

    expect(matches).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: data.expected.sampleProductName }),
    ]));

    expect(matches.map(({ id }) => id), `Search excludes ${nonMatchingName} (ID ${nonMatchingId})`)
      .not.toContain(nonMatchingId);

    const catalogIds = new Set(referenceCatalog.map(({ id }) => id));
    for (const { id } of matches) {
      expect(catalogIds.has(id), `Product ID ${id} exists in the catalog`).toBe(true);
    }
  }

  @step()
  async verifyMissingSearchIsRejected(data: MissingCatalogSearchCase): Promise<void> {
    const response = await this.catalog.search(data.form);
    expect(response.status(), `HTTP status for ${response.url()} (error envelope is transported via HTTP 200)`)
      .toBe(data.expected.httpStatus);

    const body = await response.json() as CatalogErrorBody;
    expect(body.responseCode, `Application responseCode for ${response.url()}`).toBe(data.expected.responseCode);
    expect(body.message).toBe(data.expected.message);
    expect(body.products).toBeUndefined();
  }

  @step()
  private async verifySuccessfulCatalogResponse(
    response: APIResponse,
    expected: CatalogSuccessContract,
  ): Promise<Product[]> {
    expect(response.status(), `HTTP status for ${response.url()}`).toBe(expected.httpStatus);

    const body = await response.json() as CatalogSuccessBody;
    expect(body.responseCode, `Application responseCode for ${response.url()}`).toBe(expected.responseCode);
    expect(body.products).toEqual(expect.any(Array));
    expect(body.products.length).toBeGreaterThan(0);
    const ids = new Set<number>();
    for (const product of body.products) {
      expect(product).toMatchObject({
        id: expect.any(Number),
        name: expect.stringMatching(/\S/),
        price: expect.stringMatching(expected.priceFormat),
        brand: expect.stringMatching(/\S/),
        category: {
          category: expect.stringMatching(/\S/),
          usertype: { usertype: expect.stringMatching(/\S/) },
        },
      });
      expect(Number.isInteger(product.id) && product.id > 0, 'Product ID is a positive integer').toBe(true);
      expect(ids.has(product.id), `Product ID ${product.id} is unique`).toBe(false);
      ids.add(product.id);
    }
    return body.products;
  }
}
