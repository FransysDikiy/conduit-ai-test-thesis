import { test, expect } from '@playwright/test';

test('TC-11 Logout Follow flow', async ({ page }) => {
await page.goto('http://localhost:3000');

await test.step('CP1 alert "You need to login first" appears for favourite attempt', async () => {
  const johnArticle = page.locator('.article-preview', { hasText: 'JohnQA article' });
  const favButton = johnArticle.getByRole('button', { name: '( 0 )' });

   let alertMessage = '';
    page.once('dialog', async dialog => {
      alertMessage = dialog.message();
      await dialog.accept();
    });

    await favButton.click();
    expect.soft(alertMessage).toBe('You need to login first');
    await expect.soft(favButton).toBeVisible();
});

await test.step('CP2 alert "You need to login first" appears for follow attempt', async () => {
    await page.getByText('JohnQA', { exact: true }).click();
    const followButton = page.getByRole('button', { name: 'Followers ( 0 )' });

  let alertMessage = '';
    page.once('dialog', async dialog => {
      alertMessage = dialog.message();
      await dialog.accept();
    });

    await followButton.click();
    expect.soft(alertMessage).toBe('You need to login first');
    await expect.soft(followButton).toBeVisible();
});

});