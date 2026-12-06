import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://automationexercise.com',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'api', testMatch: '**/api/tests/**/*.spec.ts' },
    { name: 'chromium', testMatch: '**/ui/tests/**/*.spec.ts', use: { browserName: 'chromium' } },
  ],
});
