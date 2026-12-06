import type { APIRequestContext, APIResponse } from '@playwright/test';
import { catalogRoutes, type CatalogSearchForm } from '../test-data/catalog.data';

export class CatalogClient {
  constructor(private readonly request: APIRequestContext) {}

  list(): Promise<APIResponse> {
    return this.request.get(catalogRoutes.products);
  }

  search(form: CatalogSearchForm): Promise<APIResponse> {
    return this.request.post(catalogRoutes.search, { form });
  }
}
