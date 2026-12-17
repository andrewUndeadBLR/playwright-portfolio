import { expect, type APIResponse } from '@playwright/test';
import type { ZodType } from 'zod';

export async function readResponse<T>(
  response: APIResponse,
  schema: ZodType<T>,
  expectedStatus = 200,
): Promise<T> {
  expect(response.status(), `HTTP status for ${response.url()}`).toBe(expectedStatus);
  const body: unknown = await response.json();
  return schema.parse(body);
}
