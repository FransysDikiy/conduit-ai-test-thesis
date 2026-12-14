// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-12 Filter the feed by a popular tag', async ({ page }) => {
    const nav = page.getByRole('navigation');
    const feedTabs = page.getByRole('main').locator('.nav-pills').getByRole('button');
    const articles = page.locator('.article-preview');
    const testingTag = page.getByRole('listitem').filter({ hasText: /^\s*testing\s*$/ });

    // The test case does not state a login state. A "third feed tab" needs "Your Feed" and
    // "Global Feed" to be there already, so the test runs logged in as TestFransys.
    await page.goto('/');
    await nav.getByRole('link', { name: 'Sign in' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(nav.getByText('TestFransys')).toBeVisible();

    // 1. Click "Home"
    await nav.getByRole('link', { name: 'Home' }).click();

    // 2. Click "testing" in "Popular Tags"
    await page.getByRole('complementary').getByRole('button', { name: 'testing' }).click();

    await test.step('CP1 a third feed tab "testing" appears and is active', async () => {
      await expect.soft(feedTabs).toHaveCount(3);
      await expect.soft(feedTabs.nth(2)).toHaveText(/^\s*testing\s*$/);
      await expect.soft(feedTabs.nth(2)).toHaveClass(/\bactive\b/);
    });

    await test.step('CP2 every listed article has the tag "testing"; "JohnQA article" is listed; articles without "testing" are not', async () => {
      await expect.soft(page.getByRole('heading', { name: 'JohnQA article' })).toBeVisible();
      await expect.soft(articles.filter({ hasNot: testingTag })).toHaveCount(0);
      await expect.soft(page.getByRole('heading', { name: 'TestFransys article' })).toHaveCount(0);
    });
  });
});
