import { expect, type Locator } from '@playwright/test';

export async function assertVisible(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible();
}

export async function assertText(locator: Locator, value: string | RegExp): Promise<void> {
  await expect(locator).toHaveText(value);
}

export async function assertAttribute(locator: Locator, name: string, value: string): Promise<void> {
  await expect(locator).toHaveAttribute(name, value);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function assertMatchingNames(names: Locator, query: string, expectedName: string): Promise<void> {
  const expected = new RegExp(`^\\s*${escapeRegex(expectedName)}\\s*$`, 'i');
  const search = new RegExp(escapeRegex(query), 'i');

  await expect(names.filter({ hasText: expected }).first()).toBeVisible();
  await expect(names.filter({ hasNotText: search })).toHaveCount(0);
}
