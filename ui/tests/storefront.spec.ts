import { guestTest, test } from '../src/fixtures/storefront.fixture.js';
import { cartSelection, catalogSearch, guestSelection } from '../src/test-data/storefront.data.js';

test('finds matching products by name', async ({ storefront }) => {
  await storefront.searchCatalogFor(catalogSearch.query);
  await storefront.verifySearchMatches(catalogSearch.query, catalogSearch.expectedProduct);
});

test('keeps the selected quantity and calculates the cart line total', async ({ storefront }) => {
  await storefront.addProductToCart(cartSelection.product, cartSelection.quantity);
  await storefront.verifyCartQuantityAndTotal(cartSelection.product, cartSelection.quantity);
});

guestTest('requires sign-in before a guest can check out', async ({ storefront }) => {
  await storefront.addProductToCart(guestSelection.product, guestSelection.quantity);
  await storefront.attemptGuestCheckout();
  await storefront.verifyCheckoutRequiresSignIn();
});
