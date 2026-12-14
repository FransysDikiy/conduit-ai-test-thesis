// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-3 Sign up with an existing email', async ({ page }) => {
    const nav = page.getByRole('navigation');

    await page.goto('/');

    // 1. Click "Sign up"
    await nav.getByRole('link', { name: 'Sign up' }).click();

    // 2. Enter Your Name, Email and Password from Test data and click "Sign up"
    await page.getByRole('textbox', { name: 'Your Name' }).fill('TestFransys2');
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await test.step('CP1 error "Email already exists.. try logging in" is shown on the sign-up page; user is not logged in', async () => {
      await expect.soft(page.getByText('Email already exists.. try logging in')).toBeVisible();
      await expect.soft(page).toHaveURL(/\/#\/register$/);
      await expect.soft(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
      await expect.soft(nav.getByRole('link', { name: 'Sign up' })).toBeVisible();
      await expect.soft(nav.getByRole('link', { name: 'New Article' })).toBeHidden();
    });
  });
});
