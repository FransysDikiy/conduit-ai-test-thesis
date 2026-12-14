// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  test('TC-9 Favorite → Favorited Articles → unfavorite', async ({ page }) => {
    const nav = page.getByRole('navigation');
    const articleHeading = page.getByRole('heading', { name: 'JohnQA article' });
    // The article page shows the same heart button twice (top and bottom)
    const heart = page.getByRole('button', { name: /favorite/i }).first();

    const readCounter = async () => {
      await expect(heart).toContainText(/\(\s*\d+\s*\)/);
      return Number((await heart.textContent())?.match(/\(\s*(\d+)\s*\)/)?.[1]);
    };

    const openArticle = async () => {
      await nav.getByRole('link', { name: 'Home' }).click();
      await page.getByRole('button', { name: 'Global Feed' }).click();
      await articleHeading.click();
      await expect(page).toHaveURL(/\/#\/article\/johnqa-article$/);
    };

    const openFavoritedArticles = async () => {
      await nav.getByText('TestFransys').click();
      await nav.getByRole('link', { name: 'Profile' }).click();
      await page.getByRole('link', { name: 'Favorited Articles' }).click();
    };

    // Precondition: logged in as TestFransys
    await page.goto('/');
    await nav.getByRole('link', { name: 'Sign in' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(nav.getByText('TestFransys')).toBeVisible();

    // 1. In "Global Feed", open "JohnQA article"
    await openArticle();

    // 2. Click the heart button and note the counter
    const countBefore = await readCounter();
    await heart.click();

    await test.step('CP1 the heart button becomes active and the counter goes up by 1', async () => {
      await expect.soft(heart).toHaveClass(/\bactive\b/);
      await expect.soft(heart).toContainText(`( ${countBefore + 1} )`);
    });

    // 3. Click the username → "Profile" → "Favorited Articles"
    await openFavoritedArticles();

    await test.step('CP2 "JohnQA article" is listed in Favorited Articles', async () => {
      await expect.soft(articleHeading).toBeVisible();
    });

    await test.step('CP3 the counter goes down by 1 and the article is no longer in Favorited Articles', async () => {
      // 4. Open "JohnQA article" again and click the heart button
      await openArticle();
      const countBeforeUnfavorite = await readCounter();
      await heart.click();
      await expect.soft(heart).toContainText(`( ${countBeforeUnfavorite - 1} )`);

      // 5. Open "Favorited Articles" again
      await openFavoritedArticles();
      await expect.soft(page.getByText("TestFransys doesn't have favorites.")).toBeVisible();
      await expect.soft(articleHeading).toHaveCount(0);
    });
  });
});
