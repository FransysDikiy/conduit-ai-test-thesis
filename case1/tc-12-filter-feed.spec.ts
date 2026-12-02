import { test, expect } from '@playwright/test';

test('TC-12 Filter the feed', async ({ page }) => {
await page.goto('http://localhost:3000');

await test.step('CP1 A third feed tab "testing" appears and is active', async () => {
   await page.getByRole('button', { name: 'testing' }).click();

   expect.soft(page.getByRole('button', { name: ' testing' })).toBeVisible();
});

await test.step('CP2 A third feed tab "testing" appears and is active', async () => {
  expect.soft(page.getByRole('link', { name: 'TestFransys article Article' })).toBeHidden();
});

});