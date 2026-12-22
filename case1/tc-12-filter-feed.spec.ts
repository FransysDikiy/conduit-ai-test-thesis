import { test, expect } from '@playwright/test';

test('TC-12 Filter the feed', async ({ page }) => {
await page.goto('http://localhost:3000');
await page.getByRole('link', { name: 'Sign in' }).click();
await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
await page.getByRole('button', { name: 'Sign in' }).click();

await test.step('CP1 A third feed tab "testing" appears and is active', async () => {
  await page.getByRole('link', { name: 'Home' }).click(); 
  await page.getByRole('button', { name: 'testing' }).click();

  const feedTabs = page.locator('.feed-toggle .nav-item');
  await expect.soft(feedTabs).toHaveCount(3);
  await expect.soft(feedTabs.nth(2)).toContainText('testing');
  await expect.soft(feedTabs.nth(2).locator('.nav-link')).toHaveClass(/active/);
});

await test.step('CP2 A third feed tab "testing" appears and is active', async () => {
  await expect.soft(page.getByRole('heading', { name: 'JohnQA article' })).toBeVisible();
  await expect.soft(page.getByRole('link', { name: 'TestFransys article Article' })).toBeHidden();

  const articles = page.locator('.article-preview');
  const count = await articles.count();
    for (let i = 0; i < count; i++) {
      await expect.soft(articles.nth(i).locator('.tag-list')).toContainText('testing');
    }
});

});