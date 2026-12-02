import { test, expect } from '@playwright/test';

test('TC-11 Logout Follow flow', async ({ page }) => {
await page.goto('http://localhost:3000');

await test.step('CP1 alert "You need to login first" appears for favourite attempt', async () => {
   await page.getByRole('button', { name: ' ( 0 )' }).nth(1).click();

   page.once('dialog', async dialog => {
      expect.soft(dialog.message()).toBe('You need to login first');
      await dialog.accept();
    });
});

await test.step('CP2 alert "You need to login first" appears for follow attempt', async () => {
    await page.getByText('JohnQA', { exact: true }).click();
    await page.getByRole('button', { name: 'Followers ( 0 )' }).click();

   page.once('dialog', async dialog => {
      expect.soft(dialog.message()).toBe('You need to login first');
      await dialog.accept();
    });
});

});