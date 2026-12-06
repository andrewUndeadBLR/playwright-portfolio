import type { Locator, Page } from '@playwright/test';

export class ShipmentBookingPage {
  readonly pickupCity: Locator;
  readonly deliveryCity: Locator;
  readonly bookingStatus: Locator;
  readonly bookingError: Locator;
  readonly details: Locator;
  readonly displayedRoute: Locator;
  readonly displayedShipmentStatus: Locator;
  private readonly bookButton: Locator;
  private readonly displayedShipmentId: Locator;

  constructor(private readonly page: Page) {
    this.pickupCity = page.getByLabel('Pickup city', { exact: true });
    this.deliveryCity = page.getByLabel('Delivery city', { exact: true });
    this.bookingStatus = page.getByRole('status');
    this.bookingError = page.getByRole('alert');
    this.details = page.getByRole('region', { name: 'Shipment details' });
    this.bookButton = page.getByRole('button', { name: 'Book shipment' });
    this.displayedShipmentId = this.details.locator('#shipment-id');
    this.displayedRoute = this.details.locator('#shipment-route');
    this.displayedShipmentStatus = this.details.locator('#shipment-status');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async enterPickupCity(city: string): Promise<void> {
    await this.pickupCity.fill(city);
  }

  async enterRoute(route: { pickup: string; delivery: string }): Promise<void> {
    await this.enterPickupCity(route.pickup);
    await this.deliveryCity.fill(route.delivery);
  }

  async bookShipment(): Promise<void> {
    await this.bookButton.click();
  }

  async shipmentId(): Promise<string> {
    return (await this.displayedShipmentId.innerText()).trim();
  }

  async isDeliveryCityMissing(): Promise<boolean> {
    return this.deliveryCity.evaluate(element => (element as HTMLInputElement).validity.valueMissing);
  }
}
