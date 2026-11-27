import { defineConfig, devices } from '@playwright/test';

// Start the application instances first: ./docker/setup.sh [instances]
// Each worker uses its own instance (port 8480 + worker); see tests/support/prestashop.ts.
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: Number(process.env.PRESTASHOP_INSTANCES || 4),
  retries: 0,
  reporter: [['list']],
  use: {
    locale: 'en-US',
    actionTimeout: 30_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'chromium',
      // BEWT runs Chrome with --screen-info={1920x1080} and a maximised window.
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
  ],
});
