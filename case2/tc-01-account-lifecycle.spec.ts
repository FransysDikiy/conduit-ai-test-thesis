// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-1 Account lifecycle: sign up → logout → login', async ({ page }) => {
    const n = Date.now();
    const username = `TestUser_${n}`;
    const email = `testuser_${n}@gmail.com`;
    const password = 'Test12345';

    const nav = page.getByRole('navigation');
    const newArticleLink = nav.getByRole('link', { name: 'New Article' });
    const loginLink = nav.getByRole('link', { name: 'Sign in' });
    const signUpLink = nav.getByRole('link', { name: 'Sign up' });

    await page.goto('/');

    // 1. Click "Sign up" in the navigation
    await signUpLink.click();

    // 2. Enter Your Name, Email and Password from Test data and click "Sign up"
    await page.getByRole('textbox', { name: 'Your Name' }).fill(username);
    await page.getByRole('textbox', { name: 'Email' }).fill(email);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await test.step('CP1 home page opens; navigation shows "New Article" and the username', async () => {
      await expect.soft(page).toHaveURL(/\/#\/$/);
      await expect.soft(newArticleLink).toBeVisible();
      await expect.soft(nav.getByText(username)).toBeVisible();
    });

    // 3. Click the username in the navigation and choose "Logout"
    await nav.getByText(username).click();
    await nav.getByRole('link', { name: 'Logout' }).click();

    await test.step('CP2 navigation shows "Login" and "Sign up"; "New Article" is not shown', async () => {
      await expect.soft(loginLink).toBeVisible();
      await expect.soft(signUpLink).toBeVisible();
      await expect.soft(newArticleLink).toBeHidden();
    });

    // 4. Click "Login", enter the email and password and click "Login"
    await loginLink.click();
    await page.getByRole('textbox', { name: 'Email' }).fill(email);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await test.step('CP3 home page opens; navigation shows the username again', async () => {
      await expect.soft(page).toHaveURL(/\/#\/$/);
      await expect.soft(nav.getByText(username)).toBeVisible();
    });
  });
});
