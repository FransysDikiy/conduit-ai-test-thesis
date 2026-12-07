// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-11 Logged-out user tries to favorite or follow', async ({ page }) => {
    const card = page.locator('.article-preview').filter({ has: page.getByRole('heading', { name: 'JohnQA article' }) });
    const heart = card.getByRole('button');
    const followersButton = page.getByRole('button', { name: 'Followers' });

    // Close every alert and record its message
    const alerts: string[] = [];
    page.on('dialog', async dialog => {
      alerts.push(dialog.message());
      await dialog.accept();
    });

    await page.goto('/');

    // 1. Open "Global Feed"
    await page.getByRole('button', { name: 'Global Feed' }).click();

    // 2. Click the heart button on "JohnQA article"
    await expect(heart).toContainText(/\(\s*\d+\s*\)/);
    const favoritesBefore = await heart.innerText();
    await heart.click();

    await test.step('CP1 alert "You need to login first" appears; favorites counter is unchanged', async () => {
      await expect.soft.poll(() => alerts).toEqual(['You need to login first']);
      await expect.soft(heart).toHaveText(favoritesBefore, { useInnerText: true });
    });

    // 3. Open JohnQA's profile (click the author name) and click "Followers"
    await card.getByRole('link', { name: 'JohnQA', exact: true }).last().click();
    await expect(followersButton).toContainText(/\(\s*\d+\s*\)/);
    const followersBefore = await followersButton.innerText();
    alerts.length = 0;
    await followersButton.click();

    await test.step('CP2 the same alert appears; follower counter is unchanged', async () => {
      await expect.soft.poll(() => alerts).toEqual(['You need to login first']);
      await expect.soft(followersButton).toHaveText(followersBefore, { useInnerText: true });
    });
  });
});
