// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-13 Add a comment → delete it', async ({ page }) => {
    const nav = page.getByRole('navigation');
    const commentInput = page.getByRole('textbox', { name: 'Write a comment...' });
    const comment = page.locator('.card').filter({ has: page.locator('.card-text', { hasText: /^123$/ }) });

    // Precondition: logged in as TestFransys
    await page.goto('/');
    await nav.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Login' }).click();

    // 1. Open "JohnQA article"
    await page.getByRole('button', { name: 'Global Feed' }).click();
    await page.getByRole('heading', { name: 'JohnQA article' }).click();

    // 2. Type the comment into "Write a comment..." and click "Post Comment"
    await commentInput.fill('123');
    await page.getByRole('button', { name: /^(Post Comment|Add comment)$/ }).click();

    await test.step('CP1 the comment is shown with its text and author TestFransys; the input field is empty again', async () => {
      await expect.soft(comment).toBeVisible();
      await expect.soft(comment.getByRole('link', { name: 'TestFransys', exact: true }).last()).toHaveText('TestFransys');
      await expect.soft(commentInput).toHaveValue('');
    });

    // 3. Click the trash icon on your comment and accept the dialog "Want to delete the comment?"
    page.once('dialog', dialog => dialog.accept());
    await comment.getByRole('button').click();

    await test.step('CP2 the comment is no longer shown', async () => {
      await expect.soft(comment).toHaveCount(0);
    });
  });
});
