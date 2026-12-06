import { readShipment } from './api/shipments.client.js';
import { sampleRoute } from './fixtures/shipment.data.js';
import { expect, test } from './fixtures/shipment-ui.fixture.js';

test('books a shipment and shows details that match the stored record', async ({ bookingPage, shipmentApi }) => {
  await bookingPage.enterRoute(sampleRoute);
  await bookingPage.bookShipment();

  await expect(bookingPage.bookingStatus).toHaveText('Shipment booked.');
  await expect(bookingPage.displayedRoute).toHaveText(`${sampleRoute.pickup} → ${sampleRoute.delivery}`);
  await expect(bookingPage.displayedShipmentStatus).toHaveText('BOOKED');
  const id = await bookingPage.shipmentId();
  expect(id).not.toBe('');

  const saved = await shipmentApi.getShipment(id);
  expect(saved.status()).toBe(200);
  expect(await readShipment(saved)).toEqual({ id, ...sampleRoute, status: 'BOOKED' });
});

test('prompts for a missing delivery city before submitting', async ({ bookingPage }) => {
  await bookingPage.enterPickupCity(sampleRoute.pickup);
  await bookingPage.bookShipment();

  await expect(bookingPage.deliveryCity).toBeFocused();
  await expect(bookingPage.deliveryCity).toHaveValue('');
  expect(await bookingPage.isDeliveryCityMissing()).toBe(true);
  await expect(bookingPage.bookingStatus).toBeEmpty();
  await expect(bookingPage.details).toBeHidden();
});

test('keeps entered cities after a single 503 and allows a successful retry', async ({ bookingPage, failNextBooking }) => {
  await failNextBooking();
  await bookingPage.enterRoute(sampleRoute);
  await bookingPage.bookShipment();

  await expect(bookingPage.bookingError).toHaveText('Could not book shipment. Please try again.');
  await expect(bookingPage.pickupCity).toHaveValue(sampleRoute.pickup);
  await expect(bookingPage.deliveryCity).toHaveValue(sampleRoute.delivery);
  await expect(bookingPage.details).toBeHidden();

  await bookingPage.bookShipment();

  await expect(bookingPage.bookingStatus).toHaveText('Shipment booked.');
  await expect(bookingPage.bookingError).toBeEmpty();
});
