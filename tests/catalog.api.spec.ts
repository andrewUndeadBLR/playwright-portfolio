import { test } from './fixtures/catalog.fixture';

test('exposes a valid product catalog', async ({ catalog }) => {
  await catalog.verifyProductsList();
});

test('returns matching catalog products for a valid search field', async ({ catalog }) => {
  await catalog.verifySearchFindsTshirts();
});

test('reports a missing search field in its error envelope', async ({ catalog }) => {
  await catalog.verifyMissingSearchIsRejected();
});
