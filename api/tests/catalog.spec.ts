import { test } from '../src/fixtures/catalog.fixture';
import { missingSearch, productsList, tshirtSearch } from '../src/test-data/catalog.data';

test('exposes a valid product catalog', async ({ catalog }): Promise<void> => {
  await catalog.verifyProductsList(productsList);
});

test('returns matching catalog products for a valid search field', async ({ catalog }): Promise<void> => {
  const referenceCatalog = await catalog.loadCatalogWithControlProduct(
    tshirtSearch.catalog,
    tshirtSearch.nonMatchingProduct,
  );
  const response = await catalog.searchProducts(tshirtSearch.form);
  await catalog.verifySearchResults(response, referenceCatalog, tshirtSearch);
});

test('reports a missing search field in its error envelope', async ({ catalog }): Promise<void> => {
  await catalog.verifyMissingSearchIsRejected(missingSearch);
});
