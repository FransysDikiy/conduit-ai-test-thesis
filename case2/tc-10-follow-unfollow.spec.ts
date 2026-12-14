// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-10 Follow → Your Feed → unfollow', async ({ page }) => {
    const nav = page.getByRole('navigation');
    const main = page.getByRole('main');
    const articleHeading = page.getByRole('heading', { name: 'JohnQA article' });
    // The article page shows the same follow button twice (top and bottom)
    const followButton = page.getByRole('button', { name: /follow JohnQA/i }).first();

    const readCounter = async () => {
      await expect(followButton).toContainText(/\(\s*\d+\s*\)/);
      return Number((await followButton.textContent())?.match(/\(\s*(\d+)\s*\)/)?.[1]);
    };

    const openArticle = async () => {
      await nav.getByRole('link', { name: 'Home' }).click();
      await page.getByRole('button', { name: 'Global Feed' }).click();
      await articleHeading.click();
      await expect(page).toHaveURL(/\/#\/article\/johnqa-article$/);
    };

    const openYourFeed = async () => {
      await nav.getByRole('link', { name: 'Home' }).click();
      await page.getByRole('button', { name: 'Your Feed' }).click();
    };

    // Precondition: logged in as TestFransys
    await page.goto('/');
    await nav.getByRole('link', { name: 'Sign in' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(nav.getByText('TestFransys')).toBeVisible();

    // 1. Open "JohnQA article"
    await openArticle();

    // 2. Click "Follow JohnQA"
    const countBefore = await readCounter();
    await followButton.click();

    await test.step('CP1 the button changes to "Unfollow JohnQA" and the follower counter goes up by 1', async () => {
      await expect.soft(followButton).toContainText('Unfollow JohnQA');
      await expect.soft(followButton).toContainText(`( ${countBefore + 1} )`);
    });

    // 3. Click "Home" and open "Your Feed"
    await openYourFeed();

    await test.step('CP2 "JohnQA article" is listed in Your Feed', async () => {
      await expect.soft(articleHeading).toBeVisible();
    });

    await test.step('CP3 the button changes back to "Follow JohnQA"; JohnQA\'s articles are no longer in Your Feed', async () => {
      // 4. Open "JohnQA article" again and click "Unfollow JohnQA"
      await openArticle();
      await page.getByRole('button', { name: /Unfollow JohnQA/ }).first().click();
      await expect.soft(followButton).toContainText('Follow JohnQA');

      // 5. Open "Your Feed" again
      await openYourFeed();
      await expect.soft(main.getByText('Articles not available.')).toBeVisible();
      await expect.soft(articleHeading).toHaveCount(0);
      await expect.soft(main.getByRole('link', { name: 'JohnQA', exact: true })).toHaveCount(0);
    });
  });
});
