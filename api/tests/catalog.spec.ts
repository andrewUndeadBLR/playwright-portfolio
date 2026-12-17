import { test } from '../src/fixtures/catalog.fixture';
import { searches, noMatch } from '../src/test-data/catalog.data';

test('exposes a valid product catalog', async ({ catalog }) => {
  await catalog.loadProducts();
});

test('lists non-empty brands with unique IDs', async ({ catalog }) => {
  await catalog.verifyBrands();
});

for (const data of searches) {
  test('returns only matching catalog products for ' + data.query, async ({ catalog }) => {
    await catalog.verifySearch(data);
  });
}

test('returns an empty list for an unknown product', async ({ catalog }) => {
  await catalog.verifyNoMatches(noMatch);
});

test('reports a missing search field', async ({ catalog }) => {
  await catalog.verifyMissingField();
});

test('rejects POST on the products list', async ({ catalog }) => {
  await catalog.verifyUnsupportedMethod();
});
