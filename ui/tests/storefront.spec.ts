import { test } from '../src/fixtures/storefront.fixture';
import {
  cartSelection,
  catalogSearch,
  guestSelection,
  secondProduct,
  unknownProduct,
} from '../src/test-data/storefront.data';

test('finds matching products by name', async ({ storefront }) => {
  await storefront.searchCatalogFor(catalogSearch.query);
  await storefront.verifySearchMatches(catalogSearch.query, catalogSearch.expectedProduct);
});

test('keeps the product price and calculates the total for the selected quantity', async ({
  storefront,
}) => {
  await storefront.openProduct(cartSelection.product);
  const expectedUnitPrice = await storefront.readProductPrice();
  await storefront.addOpenedProductToCart(cartSelection.quantity);
  await storefront.verifyCartPricing(
    cartSelection.product,
    cartSelection.quantity,
    expectedUnitPrice,
  );
});

test('requires sign-in before a guest can check out', async ({ storefront }) => {
  await storefront.openProduct(guestSelection.product);
  await storefront.addOpenedProductToCart(guestSelection.quantity);
  await storefront.attemptGuestCheckout();
  await storefront.verifyCheckoutRequiresSignIn();
});

test('shows no product cards for an unknown name', async ({ storefront }) => {
  await storefront.searchCatalogFor(unknownProduct);
  await storefront.verifyEmptySearch();
});

test('keeps the selected quantity after reload', async ({ storefront }) => {
  const { product, quantity } = cartSelection;
  await storefront.openProduct(product);
  await storefront.addOpenedProductToCart(quantity);
  await storefront.verifyQuantity(product, quantity);
  await storefront.reloadCart();
  await storefront.verifyQuantity(product, quantity);
});

test('removing one product preserves the other cart line', async ({ storefront }) => {
  const { product, quantity } = cartSelection;
  await storefront.openProduct(product);
  await storefront.addOpenedProductToCart(quantity);
  await storefront.openProduct(secondProduct);
  await storefront.addOpenedProductToCart(1);
  await storefront.verifyQuantity(product, quantity);
  await storefront.verifyQuantity(secondProduct, 1);
  await storefront.removeProduct(secondProduct);
  await storefront.verifyQuantity(product, quantity);
});
