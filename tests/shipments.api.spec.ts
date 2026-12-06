import { readShipment } from './api/shipments.client.js';
import { expect, test } from './fixtures/shipment-api.fixture.js';
import { sampleRoute } from './fixtures/shipment.data.js';

test.describe('Shipment API', () => {
  test('books a shipment and persists its route and initial status', async ({ shipmentApi }) => {
    const created = await shipmentApi.createShipment(sampleRoute);
    expect(created.status()).toBe(201);
    const shipment = await readShipment(created);
    expect(shipment).toEqual({ id: expect.any(String), ...sampleRoute, status: 'BOOKED' });

    const saved = await shipmentApi.getShipment(shipment.id);
    expect(saved.status()).toBe(200);
    expect(await readShipment(saved)).toEqual(shipment);
  });

  test('advances a shipment through pickup and delivery', async ({ shipmentApi, bookedShipment }) => {
    const { id } = bookedShipment;
    for (const status of ['PICKED_UP', 'DELIVERED'] as const) {
      await test.step(`Change status to ${status}`, async () => {
        const updated = await shipmentApi.updateStatus(id, status);
        expect(updated.status()).toBe(200);
        expect(await readShipment(updated)).toEqual({ ...bookedShipment, status });
      });
    }

    const saved = await shipmentApi.getShipment(id);
    expect(saved.status()).toBe(200);
    expect(await readShipment(saved)).toEqual({ ...bookedShipment, status: 'DELIVERED' });
  });

  test('rejects skipping pickup without changing the shipment', async ({ shipmentApi, bookedShipment }) => {
    const rejected = await shipmentApi.updateStatus(bookedShipment.id, 'DELIVERED');
    expect(rejected.status()).toBe(409);
    expect(await rejected.json()).toEqual({ error: 'Invalid shipment status transition.' });

    const saved = await shipmentApi.getShipment(bookedShipment.id);
    expect(saved.status()).toBe(200);
    expect(await readShipment(saved)).toEqual(bookedShipment);
  });

  test('rejects a booking with a blank destination', async ({ shipmentApi }) => {
    const response = await shipmentApi.createShipment({ ...sampleRoute, delivery: '   ' });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Pickup and delivery are required.' });
  });

  test('returns not found for an unrecognized shipment ID', async ({ shipmentApi }) => {
    const response = await shipmentApi.getShipment('missing-id');
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Shipment not found.' });
  });
});
