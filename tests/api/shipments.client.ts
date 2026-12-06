import type { APIRequestContext, APIResponse } from '@playwright/test';

export const shipmentsPath = '/api/shipments';

export type ShipmentRoute = Readonly<{ pickup: string; delivery: string }>;
export type ShipmentStatus = 'BOOKED' | 'PICKED_UP' | 'DELIVERED';
export type Shipment = Readonly<ShipmentRoute & { id: string; status: ShipmentStatus }>;

export class ShipmentsClient {
  constructor(private readonly request: APIRequestContext) {}

  createShipment(route: ShipmentRoute): Promise<APIResponse> {
    return this.request.post(shipmentsPath, { data: route });
  }

  getShipment(id: string): Promise<APIResponse> {
    return this.request.get(this.shipmentUrl(id));
  }

  updateStatus(id: string, status: ShipmentStatus): Promise<APIResponse> {
    return this.request.patch(`${this.shipmentUrl(id)}/status`, { data: { status } });
  }

  private shipmentUrl(id: string): string {
    return `${shipmentsPath}/${encodeURIComponent(id)}`;
  }
}

function isShipment(value: unknown): value is Shipment {
  if (typeof value !== 'object' || value === null) return false;
  const fields = value as Record<string, unknown>;
  return typeof fields.id === 'string' && fields.id.length > 0
    && typeof fields.pickup === 'string'
    && typeof fields.delivery === 'string'
    && (fields.status === 'BOOKED' || fields.status === 'PICKED_UP' || fields.status === 'DELIVERED');
}

export async function readShipment(response: APIResponse): Promise<Shipment> {
  const payload: unknown = await response.json();
  if (!isShipment(payload)) {
    throw new Error(`Invalid shipment payload from ${response.url()}: ${JSON.stringify(payload)}`);
  }
  return payload;
}
