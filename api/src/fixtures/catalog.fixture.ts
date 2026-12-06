import { test as base } from '@playwright/test';
import { CatalogClient } from '../clients/catalog.client';
import { CatalogSteps } from '../steps/catalog.steps';

export const test = base.extend<{ catalog: CatalogSteps }>({
  catalog: async ({ request }, use): Promise<void> => {
    await use(new CatalogSteps(new CatalogClient(request)));
  },
});
