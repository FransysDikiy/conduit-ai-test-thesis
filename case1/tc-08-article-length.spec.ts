import { test, expect } from '@playwright/test';

test('TC-8 Title length 255 / 256 characters', async ({ page }) => {
  const titleA = 'A'.repeat(255);
  const titleB = 'A'.repeat(256);

  await page.goto('http://localhost:3000');
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await test.step('CP1 the article is published and the full 255-character title is shown', async () => {
    await page.getByRole('link', { name: 'New Article' }).click();
    await page.getByRole('textbox', { name: 'Article Title' }).fill(titleA);
    await page.getByRole('textbox', { name: 'What\'s this article about?' }).fill('Short description');
    await page.getByRole('textbox', { name: 'Write your article' }).fill('Article body text');
    await page.getByRole('button', { name: 'Publish Article' }).click();

    await expect.soft(page).toHaveURL(/http:\/\/localhost:3000\/#\/article\//);
    await expect.soft(page.getByRole('heading', { name: titleA })).toBeVisible();
  });

  await test.step('CP2an error message is shown that refers to the title or its length and contains no database details', async () => {
    await page.getByRole('link', { name: 'New Article' }).click();
    await page.getByRole('textbox', { name: 'Article Title' }).fill(titleB);
    await page.getByRole('textbox', { name: 'What\'s this article about?' }).fill('Short description');
    await page.getByRole('textbox', { name: 'Write your article' }).fill('Article body text');
    await page.getByRole('button', { name: 'Publish Article' }).click();

    await expect.soft(page.getByText('Title is too long')).toBeVisible();
  });
});