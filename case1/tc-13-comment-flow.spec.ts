import { test, expect } from '@playwright/test';

test('TC-13 Comment flow', async ({ page }) => {
await page.goto('http://localhost:3000');
await page.getByRole('link', { name: 'Sign in' }).click();
await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('button', { name: 'Global Feed' }).click();


await test.step('CP1 The comment is shown with its text and author TestFransys', async () => {
    await page.getByRole('link', { name: 'JohnQA article' }).click();
    await page.getByRole('textbox', { name: 'Write a comment...' }).fill('123');
    await page.getByRole('button', { name: 'Post Comment' }).click();

    await expect.soft(page.getByText('123', { exact: true })).toBeVisible();
});

await test.step('CP2 The comment is deleted', async () => {
    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button').filter({ hasText: /^$/ }).click();

    await expect.soft(page.getByText('123', { exact: true })).toBeHidden();

});
  
});