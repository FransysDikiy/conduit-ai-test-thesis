// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  // App bug: a 256-character title shows the raw DB error "value too long for type character varying(255)"
  // instead of a user-friendly message (CP2 forbids database details).
  test.fixme('TC-8 Title length 255 / 256 characters', async ({ page }) => {
    const titleA = 'A'.repeat(255);
    const titleB = 'A'.repeat(256);

    const nav = page.getByRole('navigation');
    const main = page.getByRole('main');

    const publishArticle = async (title: string) => {
      await nav.getByRole('link', { name: 'New Article' }).click();
      await page.getByRole('textbox', { name: 'Title', exact: true }).fill(title);
      await page.getByRole('textbox', { name: "What's this article about?" }).fill('Short description');
      await page.getByRole('textbox', { name: 'Write your article (in markdown)' }).fill('Article body text');
      await page.getByRole('button', { name: 'Publish Article' }).click();
    };

    // Precondition: logged in as TestFransys
    await page.goto('/');
    await nav.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Login' }).click();

    // 1. Publish an article with Title A
    await publishArticle(titleA);

    await test.step('CP1 the article is published and the full 255-character title is shown', async () => {
      await expect.soft(page).toHaveURL(/\/#\/article\//);
      await expect.soft(main.getByRole('heading', { level: 1 })).toHaveText(titleA);
    });

    // 2. Publish an article with Title B
    await publishArticle(titleB);

    await test.step('CP2 error about the title or its length without database details; page stays on /editor', async () => {
      await expect.soft(main.getByText(/title|too long|too many characters|length|\d+ characters|maximum/i).first()).toBeVisible();
      await expect.soft(main).not.toContainText(/character varying|varchar|for type|sequelize|SQL|database|column/i);
      await expect.soft(page).toHaveURL(/\/#\/editor$/);
    });
  });
});
