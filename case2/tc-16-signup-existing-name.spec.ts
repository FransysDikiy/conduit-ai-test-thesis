// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  // APP BUG: sign-up with the already used name "TestFransys" is accepted (user lands on home page)
  // instead of showing a "name already used" error and staying on /register.
  test.fixme('TC-16 Sign up with an existing name', async ({ page }) => {
    const n = Date.now();
    const nav = page.getByRole('navigation');

    await page.goto('/');

    // 1. Click "Sign up"
    await nav.getByRole('link', { name: 'Sign up' }).click();

    // 2. Enter Your Name, Email and Password from Test data and click "Sign up"
    await page.getByRole('textbox', { name: 'Your Name' }).fill('TestFransys');
    await page.getByRole('textbox', { name: 'Email' }).fill(`testfransys_${n}@gmail.com`);
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await test.step('CP1 error that the name is already used; page stays on /register; navigation shows "Login"', async () => {
      // The exact wording is not given: it must mention the name and say that it is already used
      await expect
        .soft(page.getByRole('main').getByText(/name\b.*(already|taken|in use|used|exists)|(already|taken).*name\b/i))
        .toBeVisible();
      await expect.soft(page).toHaveURL(/\/#\/register$/);
      await expect.soft(nav.getByRole('link', { name: 'Login' })).toBeVisible();
    });
  });
});
