// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-14 Update picture, name and bio', async ({ page }) => {
    const n = Date.now();
    const username = `Test_${n}`;
    const newUsername = `TestNew_${n}`;
    const email = `test_${n}@gmail.com`;
    const password = 'Test12345';
    const pictureUrl = 'https://cataas.com/cat/cute';

    const nav = page.getByRole('navigation');
    // The username in the navigation, before or after the rename
    const userMenu = nav.getByText(new RegExp(`Test(New)?_${n}`));

    // Precondition: logged in as a fresh account created for this test
    await page.goto('/');
    await nav.getByRole('link', { name: 'Sign up' }).click();
    await page.getByRole('textbox', { name: 'Your Name' }).fill(username);
    await page.getByRole('textbox', { name: 'Email' }).fill(email);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign up' }).click();

    // 1. Click the username → "Settings"
    await userMenu.click();
    await nav.getByRole('link', { name: 'Settings' }).click();

    // 2. Fill picture URL, name and bio; leave "Password" empty; click "Update Settings"
    const nameInput = page.getByRole('textbox', { name: 'Your Name' });
    await expect(nameInput).toHaveValue(username);
    await page.getByRole('textbox', { name: 'URL of profile picture' }).fill(pictureUrl);
    await nameInput.fill(newUsername);
    await page.getByRole('textbox', { name: 'Short bio about you' }).fill('QA rules');
    await page.getByRole('button', { name: 'Update Settings' }).click();

    await test.step('CP1 the navigation shows the new name, and its picture address is the test picture URL', async () => {
      await expect.soft(nav.getByText(newUsername)).toBeVisible();
      await expect.soft(nav.getByRole('img')).toHaveAttribute('src', pictureUrl);
    });

    // The dropdown is a toggle that may already be open from step 1 (Settings is a top-level link),
    // so open it only when it is closed
    const openMenu = async () => {
      if (!(await nav.getByRole('link', { name: 'Logout' }).isVisible())) await userMenu.click();
    };

    // 3. Click the username → "Profile"
    await openMenu();
    await nav.getByRole('link', { name: 'Profile' }).click();

    await test.step('CP2 the profile page shows the bio "QA rules" and the test picture', async () => {
      const main = page.getByRole('main');
      await expect.soft(page).toHaveURL(new RegExp(`/#/profile/${newUsername}$`));
      await expect.soft(main.getByText('QA rules')).toBeVisible();
      await expect.soft(main.getByRole('img').first()).toHaveAttribute('src', pictureUrl);
    });

    // 4. Log out and log in again with the same email and password
    await openMenu();
    await nav.getByRole('link', { name: 'Logout' }).click();
    await nav.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill(email);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Login' }).click();

    await test.step('CP3 login with the unchanged password succeeds', async () => {
      await expect.soft(page).toHaveURL(/\/#\/$/);
      await expect.soft(nav.getByRole('link', { name: 'New Article' })).toBeVisible();
      await expect.soft(nav.getByText(newUsername)).toBeVisible();
    });
  });
});
