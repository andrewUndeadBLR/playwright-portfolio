import type { Route } from '@playwright/test';
import { shipmentsPath } from '../api/shipments.client.js';
import { ShipmentBookingPage } from '../pages/shipment-booking.page.js';
import { test as apiTest } from './shipment-api.fixture.js';

export { expect } from '@playwright/test';

type ShipmentUiFixtures = {
  bookingPage: ShipmentBookingPage;
  failNextBooking: () => Promise<void>;
};

export const test = apiTest.extend<ShipmentUiFixtures>({
  bookingPage: async ({ page }, use) => {
    const bookingPage = new ShipmentBookingPage(page);
    await bookingPage.open();
    await use(bookingPage);
  },
  failNextBooking: async ({ page }, use) => {
    const isBookingEndpoint = (url: URL) => url.pathname === shipmentsPath;
    let pendingFailure = false;
    const intercept = async (route: Route) => {
      if (pendingFailure && route.request().method() === 'POST') {
        pendingFailure = false;
        await route.fulfill({ status: 503, json: { error: 'Service unavailable' } });
      } else {
        await route.fallback();
      }
    };

    await page.route(isBookingEndpoint, intercept);
    try {
      await use(async () => { pendingFailure = true; });
    } finally {
      await page.unroute(isBookingEndpoint, intercept);
    }
  },
});
