import { guestTest, test } from '../src/fixtures/storefront.fixture.js';
import { cartSelection, catalogSearch, guestSelection } from '../src/test-data/storefront.data.js';

test('finds matching products by name', async ({ storefront }) => {
  await storefront.searchCatalogFor(catalogSearch.query);
  await storefront.verifySearchMatches(catalogSearch.query, catalogSearch.expectedProduct);
});

test('keeps the product price and calculates the total for the selected quantity', async ({ storefront }) => {
  await storefront.openProduct(cartSelection.product);
  const expectedUnitPrice = await storefront.readProductPrice();
  await storefront.addOpenedProductToCart(cartSelection.quantity);
  await storefront.verifyCartPricing(cartSelection.product, cartSelection.quantity, expectedUnitPrice);
});

guestTest('requires sign-in before a guest can check out', async ({ storefront }) => {
  await storefront.openProduct(guestSelection.product);
  await storefront.addOpenedProductToCart(guestSelection.quantity);
  await storefront.attemptGuestCheckout();
  await storefront.verifyCheckoutRequiresSignIn();
});
