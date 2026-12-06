import { test as base } from '@playwright/test';
import { CatalogClient } from '../api/catalog.client';
import { CatalogSteps } from '../steps/catalog.steps';

export const test = base.extend<{ catalog: CatalogSteps }>({
  catalog: async ({ request }, use) => {
    await use(new CatalogSteps(new CatalogClient(request)));
  },
});
