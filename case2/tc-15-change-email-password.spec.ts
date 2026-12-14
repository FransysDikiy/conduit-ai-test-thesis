// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-15 Change email and password → log in with the new ones', async ({ page }) => {
    const n = Date.now();
    const username = `Test_${n}`;
    const email = `test_${n}@gmail.com`;
    const password = 'Test12345';
    const newEmail = `testnew_${n}@gmail.com`;
    const newPassword = 'NewPass123';

    const nav = page.getByRole('navigation');
    const userMenu = nav.getByText(username);
    const emailInput = page.getByRole('textbox', { name: 'Email' });
    const passwordInput = page.getByRole('textbox', { name: 'Password' });

    const logout = async () => {
      // The dropdown is a toggle that may already be open; open it only when closed
      if (!(await nav.getByRole('link', { name: 'Logout' }).isVisible())) await userMenu.click();
      await nav.getByRole('link', { name: 'Logout' }).click();
    };

    const login = async (loginEmail: string, loginPassword: string) => {
      await nav.getByRole('link', { name: 'Login' }).click();
      await emailInput.fill(loginEmail);
      await passwordInput.fill(loginPassword);
      await page.getByRole('button', { name: 'Login' }).click();
    };

    // Precondition: logged in as a fresh account created for this test
    await page.goto('/');
    await nav.getByRole('link', { name: 'Sign up' }).click();
    await page.getByRole('textbox', { name: 'Your Name' }).fill(username);
    await emailInput.fill(email);
    await passwordInput.fill(password);
    await page.getByRole('button', { name: 'Sign up' }).click();

    // 1. Click the username → "Settings"
    await userMenu.click();
    await nav.getByRole('link', { name: 'Settings' }).click();

    // 2. Replace Email and Password with the values from Test data; click "Update Settings"
    await expect(emailInput).toHaveValue(email);
    await emailInput.fill(newEmail);
    await passwordInput.fill(newPassword);
    const updateResponse = page.waitForResponse(
      response => response.url().includes('/api/') && response.request().method() !== 'GET',
    );
    await page.getByRole('button', { name: 'Update Settings' }).click();
    await updateResponse;

    // 3. Log out; log in with the new email and new password
    await logout();
    await login(newEmail, newPassword);

    await test.step('CP1 login succeeds; the navigation shows the username', async () => {
      await expect.soft(page).toHaveURL(/\/#\/$/);
      await expect.soft(nav.getByRole('link', { name: 'New Article' })).toBeVisible();
      await expect.soft(userMenu).toBeVisible();
    });

    // 4. Log out; log in with the old email and old password
    // (there is nothing to log out from if the login in step 3 failed)
    if (await userMenu.isVisible()) await logout();
    await login(email, password);

    await test.step('CP2 login fails with "Email not found sign in first"', async () => {
      await expect.soft(page.getByText('Email not found sign in first')).toBeVisible();
      await expect.soft(page).toHaveURL(/\/#\/login$/);
      await expect.soft(nav.getByRole('link', { name: 'Login' })).toBeVisible();
    });
  });
});
