// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-2 Sign up with invalid email', async ({ page }) => {
    const n = Date.now();
    const nav = page.getByRole('navigation');
    const emailInput = page.getByRole('textbox', { name: 'Email' });

    // Record every form submission sent to the server (POST request)
    const sentForms: string[] = [];
    page.on('request', request => {
      if (request.method() === 'POST') sentForms.push(request.url());
    });

    await page.goto('/');

    // 1. Click "Sign up"
    await nav.getByRole('link', { name: 'Sign up' }).click();

    // 2. Enter Your Name, Email and Password from Test data and click "Sign up"
    await page.getByRole('textbox', { name: 'Your Name' }).fill(`TestInvalid_${n}`);
    await emailInput.fill('test1234');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await test.step('CP1 Email field is invalid, form is not sent, page stays on /register, navigation shows "Login"', async () => {
      await expect.soft(emailInput.and(page.locator(':invalid'))).toBeVisible();
      await expect.soft(page).toHaveURL(/\/#\/register$/);
      await expect.soft(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
      expect.soft(sentForms).toEqual([]);
    });
  });
});
