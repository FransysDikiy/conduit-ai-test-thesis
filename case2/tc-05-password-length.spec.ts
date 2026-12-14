// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  // APP BUG: sign-up accepts the 4-character password "1234", but logging in with the same
  // credentials fails (stays on /#/login, user not logged in). CP2 expects login to succeed.
  test.fixme('TC-5 Password length: sign up vs. login', async ({ page }) => {
    const n = Date.now();
    const username = `ShortPwd_${n}`;
    const email = `shortpwd_${n}@gmail.com`;
    const password = '1234';

    const nav = page.getByRole('navigation');
    const newArticleLink = nav.getByRole('link', { name: 'New Article' });

    await page.goto('/');

    // 1. Sign up with the data from Test data
    await nav.getByRole('link', { name: 'Sign up' }).click();
    await page.getByRole('textbox', { name: 'Your Name' }).fill(username);
    await page.getByRole('textbox', { name: 'Email' }).fill(email);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await test.step('CP1 the account is created and the user is logged in', async () => {
      await expect.soft(page).toHaveURL(/\/#\/$/);
      await expect.soft(newArticleLink).toBeVisible();
      await expect.soft(nav.getByText(username)).toBeVisible();
    });

    // 2. Click the username and choose "Logout"
    await nav.getByText(username).click();
    await nav.getByRole('link', { name: 'Logout' }).click();

    // 3. Click "Login", enter the same email and password and click "Login"
    await nav.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill(email);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Login' }).click();

    await test.step('CP2 login with the same password succeeds', async () => {
      await expect.soft(page).toHaveURL(/\/#\/$/);
      await expect.soft(newArticleLink).toBeVisible();
      await expect.soft(nav.getByText(username)).toBeVisible();
    });
  });
});
