import { expect, test as base } from '@playwright/test';
import { readShipment, ShipmentsClient, type Shipment } from '../api/shipments.client.js';
import { sampleRoute } from './shipment.data.js';

type ShipmentApiFixtures = {
  shipmentApi: ShipmentsClient;
  bookedShipment: Shipment;
};

export const test = base.extend<ShipmentApiFixtures>({
  shipmentApi: async ({ request }, use) => {
    await use(new ShipmentsClient(request));
  },
  bookedShipment: async ({ shipmentApi }, use) => {
    const response = await shipmentApi.createShipment(sampleRoute);
    expect(response.status(), 'Test setup: book a new isolated shipment').toBe(201);
    const shipment = await readShipment(response);
    expect(shipment.status, 'Test setup: initial status must be BOOKED').toBe('BOOKED');
    await use(shipment);
  },
});

export { expect };
