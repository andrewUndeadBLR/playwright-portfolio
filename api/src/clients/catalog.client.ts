import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { CatalogSearchForm } from '../contracts/catalog';

const products = '/api/productsList';

export class CatalogClient {
  constructor(private readonly request: APIRequestContext) {}

  list(): Promise<APIResponse> {
    return this.request.get(products);
  }

  postProducts(): Promise<APIResponse> {
    return this.request.post(products);
  }

  brands(): Promise<APIResponse> {
    return this.request.get('/api/brandsList');
  }

  search(form: CatalogSearchForm): Promise<APIResponse> {
    return this.request.post('/api/searchProduct', { form });
  }
}
