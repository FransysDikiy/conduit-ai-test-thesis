// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-7 Publish with an empty title', async ({ page }) => {
    const nav = page.getByRole('navigation');
    const titleInput = page.getByRole('textbox', { name: 'Article Title' });

    // Precondition: logged in as TestFransys
    await page.goto('/');
    await nav.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Login' }).click();

    // 1. Click "New Article"
    await nav.getByRole('link', { name: 'New Article' }).click();

    // 2. Fill description and body from Test data, leave "Article Title" empty
    await page.getByRole('textbox', { name: "What's this article about?" }).fill('Short description');
    await page.getByRole('textbox', { name: 'Write your article (in markdown)' }).fill('Article body text');

    // Record every form submission sent to the server (POST request)
    const sentForms: string[] = [];
    page.on('request', request => {
      if (request.method() === 'POST') sentForms.push(request.url());
    });

    // 3. Click "Publish Article"
    await page.getByRole('button', { name: /^Publish( Article)?$/ }).click();

    await test.step('CP1 "Article Title" field is invalid, form is not sent, page stays on /editor', async () => {
      await expect.soft(titleInput.and(page.locator(':invalid'))).toBeVisible();
      await expect.soft(page).toHaveURL(/\/#\/editor$/);
      expect.soft(sentForms).toEqual([]);
    });
  });
});
