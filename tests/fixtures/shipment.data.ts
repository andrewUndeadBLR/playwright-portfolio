import type { ShipmentRoute } from '../api/shipments.client.js';

export const sampleRoute = {
  pickup: 'Austin, TX',
  delivery: 'Denver, CO',
} as const satisfies ShipmentRoute;
