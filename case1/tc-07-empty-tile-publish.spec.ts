import { test, expect } from '@playwright/test';

test('TC-7 Publish with an empty title', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await test.step('CP1: the browser marks the "Article Title" field as invalid and does not send the form', async () => {
    await page.getByRole('link', { name: 'New Article' }).click();
    await page.getByRole('textbox', { name: 'What\'s this article about?' }).fill('Short description');
    await page.getByRole('textbox', { name: 'Write your article' }).fill('Article body text');
    await page.getByRole('button', { name: 'Publish Article' }).click();

    await expect.soft(page.locator('input[placeholder="Article Title"]:invalid')).toBeVisible();

    });
  });