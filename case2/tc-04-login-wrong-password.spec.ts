// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-4 Login with wrong password', async ({ page }) => {
    const nav = page.getByRole('navigation');
    const loginLink = nav.getByRole('link', { name: 'Sign in' });

    await page.goto('/');

    // 1. Click "Login"
    await loginLink.click();

    // 2. Enter Email and Password from Test data and click "Login"
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Wrong12345');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await test.step('CP1 error "Wrong email/password combination" is shown; page stays on /login; navigation shows "Login"', async () => {
      await expect.soft(page.getByText('Wrong email/password combination')).toBeVisible();
      await expect.soft(page).toHaveURL(/\/#\/login$/);
      await expect.soft(loginLink).toBeVisible();
    });
  });
});
