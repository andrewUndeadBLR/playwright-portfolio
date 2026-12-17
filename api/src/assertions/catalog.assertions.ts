import { expect } from '@playwright/test';
import type { Product } from '../contracts/catalog';

export function expectUniqueIds(records: readonly { id: number }[], label: string): void {
  const seen = new Set<number>();
  for (const { id } of records) {
    expect(seen.has(id), `${label} ID ${id} must be unique`).toBe(false);
    seen.add(id);
  }
}

export function expectMatchingProducts(
  actual: readonly Product[],
  expected: readonly Product[],
  query: string,
): void {
  const byId = (a: Product, b: Product) => a.id - b.id;
  expect([...actual].sort(byId), `All catalog records matching "${query}"`).toEqual(
    [...expected].sort(byId),
  );
}
