import { defineConfig, devices } from '@playwright/test';

export default defineConfig({globalSetup: './setup/global-setup.ts',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [
    ['list'],
    ['json', { outputFile: 'results/results.json' }],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'case1', testDir: './case1', use: { ...devices['Desktop Chrome'] } },
    { name: 'case2', testDir: './case2', use: { ...devices['Desktop Chrome'] } },
  ],
});
