import { expect, test, type APIRequestContext } from '@playwright/test';

const route = { pickup: 'Austin, TX', delivery: 'Denver, CO' } as const;
const shipments = '/api/shipments';

async function book(request: APIRequestContext) {
  const response = await request.post(shipments, { data: route });
  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body).toEqual({ id: expect.any(String), ...route, status: 'BOOKED' });
  return body as typeof route & { id: string; status: 'BOOKED' };
}

test('books a shipment and persists its route and initial status', async ({ request }) => {
  const shipment = await book(request);
  const response = await request.get(`${shipments}/${shipment.id}`);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(shipment);
});

test('advances a shipment through pickup and delivery', async ({ request }) => {
  const shipment = await book(request);
  const resource = `${shipments}/${shipment.id}`;
  for (const status of ['PICKED_UP', 'DELIVERED'] as const) {
    const response = await request.patch(`${resource}/status`, { data: { status } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...shipment, status });
  }
  const persisted = await request.get(resource);
  expect(persisted.status()).toBe(200);
  expect(await persisted.json()).toEqual({ ...shipment, status: 'DELIVERED' });
});

test('rejects skipping pickup without changing the shipment', async ({ request }) => {
  const shipment = await book(request);
  const resource = `${shipments}/${shipment.id}`;
  const response = await request.patch(`${resource}/status`, { data: { status: 'DELIVERED' } });
  expect(response.status()).toBe(409);
  expect(await response.json()).toEqual({ error: 'Invalid shipment status transition.' });
  const persisted = await request.get(resource);
  expect(persisted.status()).toBe(200);
  expect(await persisted.json()).toEqual(shipment);
});

test('rejects a booking with a blank destination', async ({ request }) => {
  const response = await request.post(shipments, { data: { ...route, delivery: '   ' } });
  expect(response.status()).toBe(400);
  expect(await response.json()).toEqual({ error: 'Pickup and delivery are required.' });
});

test('returns not found for an unrecognized shipment ID', async ({ request }) => {
  const response = await request.get(`${shipments}/missing-id`);
  expect(response.status()).toBe(404);
  expect(await response.json()).toEqual({ error: 'Shipment not found.' });
});
