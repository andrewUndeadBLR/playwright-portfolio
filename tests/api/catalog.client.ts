import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category: {
    category: string;
    usertype: { usertype: string };
  };
}

export interface CatalogResult {
  httpStatus: number;
  body: { responseCode: number; products?: Product[]; message?: string };
}

export class CatalogClient {
  constructor(private readonly request: APIRequestContext) {}

  async list(): Promise<CatalogResult> {
    return this.read(await this.request.get('/api/productsList'));
  }

  async search(query?: string): Promise<CatalogResult> {
    const form: Record<string, string> = query === undefined ? {} : { search_product: query };
    return this.read(await this.request.post('/api/searchProduct', { form }));
  }

  private async read(response: APIResponse): Promise<CatalogResult> {
    const httpStatus = response.status();
    try {
      return { httpStatus, body: await response.json() as CatalogResult['body'] };
    } catch (cause) {
      throw new Error(`Expected a JSON practice API response from ${response.url()}, got HTTP ${httpStatus}.`, { cause });
    }
  }
}
