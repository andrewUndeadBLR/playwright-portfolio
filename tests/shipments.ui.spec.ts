import { expect, test, type Page } from '@playwright/test';

const cities = { pickup: 'Austin, TX', delivery: 'Denver, CO' } as const;

async function fillRoute(page: Page) {
  await page.getByLabel('Pickup city').fill(cities.pickup);
  await page.getByLabel('Delivery city').fill(cities.delivery);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('books a shipment and shows details that match the stored record', async ({ page, request }) => {
  await fillRoute(page);
  await page.getByRole('button', { name: 'Book shipment' }).click();

  await expect(page.getByRole('status')).toHaveText('Shipment booked.');
  const details = page.getByRole('region', { name: 'Shipment details' });
  await expect(details.getByText('Austin, TX → Denver, CO')).toBeVisible();
  await expect(details.getByText('BOOKED', { exact: true })).toBeVisible();
  const id = (await details.locator('#shipment-id').innerText()).trim();
  expect(id).not.toBe('');

  const saved = await request.get('/api/shipments/' + encodeURIComponent(id));
  expect(saved.status()).toBe(200);
  expect(await saved.json()).toEqual({ id, ...cities, status: 'BOOKED' });
});

test('prompts for a missing delivery city before submitting', async ({ page }) => {
  await page.getByLabel('Pickup city').fill(cities.pickup);
  await page.getByRole('button', { name: 'Book shipment' }).click();

  const delivery = page.getByLabel('Delivery city');
  await expect(delivery).toBeFocused();
  await expect(delivery).toHaveJSProperty('value', '');
  expect(await delivery.evaluate(element => (element as HTMLInputElement).validity.valueMissing)).toBe(true);
  await expect(page.getByRole('status')).toBeEmpty();
  await expect(page.getByRole('region', { name: 'Shipment details' })).toBeHidden();
});

test('keeps entered cities after a single 503 and allows a successful retry', async ({ page }) => {
  await page.route('**/api/shipments', async route => {
    await route.fulfill({ status: 503, json: { error: 'Service unavailable' } });
  }, { times: 1 });

  await fillRoute(page);
  const book = page.getByRole('button', { name: 'Book shipment' });
  await book.click();

  await expect(page.getByRole('alert')).toHaveText('Could not book shipment. Please try again.');
  await expect(page.getByLabel('Pickup city')).toHaveValue(cities.pickup);
  await expect(page.getByLabel('Delivery city')).toHaveValue(cities.delivery);
  await expect(page.getByRole('region', { name: 'Shipment details' })).toBeHidden();

  await book.click();
  await expect(page.getByRole('status')).toHaveText('Shipment booked.');
  await expect(page.getByRole('alert')).toBeEmpty();
});
