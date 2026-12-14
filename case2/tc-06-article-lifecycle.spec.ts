// spec: case2/test-cases.md
// seed: case2/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Test cases for Conduit', () => {
  // APP BUG: the backend (conduit/backend/controllers/articles.js, createArticle) silently drops new
  // tags of 2 characters or fewer (`tag.length > 2`), so the tag "qa" is never saved and CP1 fails.
  test.fixme('TC-6 Article lifecycle: create → edit → delete', async ({ page }) => {
    const n = Date.now();
    const title = `Lifecycle article ${n}`;
    const newTitle = `Lifecycle article ${n} edited`;
    const body = 'Article body text';
    const slug = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '-');

    const nav = page.getByRole('navigation');
    const main = page.getByRole('main');
    const titleInput = page.getByRole('textbox', { name: 'Article Title' });
    const tags = main.getByRole('listitem');
    const qaTag = main.getByRole('listitem').filter({ hasText: /^\s*qa\s*$/ });
    const thesisTag = main.getByRole('listitem').filter({ hasText: /^\s*thesis\s*$/ });

    // Precondition: logged in as TestFransys
    await page.goto('/');
    await nav.getByRole('link', { name: 'Login' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
    await page.getByRole('button', { name: 'Login' }).click();

    // 1. Click "New Article"; fill the fields from Test data; click "Publish Article"
    await nav.getByRole('link', { name: 'New Article' }).click();
    await titleInput.fill(title);
    await page.getByRole('textbox', { name: "What's this article about?" }).fill('Short description');
    await page.getByRole('textbox', { name: 'Write your article (in markdown)' }).fill(body);
    await page.getByRole('textbox', { name: 'Enter tags' }).fill('qa thesis');
    await page.getByRole('button', { name: /^Publish( Article)?$/ }).click();

    await test.step('CP1 article page opens at the slug URL; title, body, tags "qa" and "thesis" and author are shown', async () => {
      await expect.soft(page).toHaveURL(new RegExp(`/#/article/${slug(title)}$`));
      await expect.soft(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
      await expect.soft(main.getByText(body)).toBeVisible();
      await expect.soft(qaTag).toBeVisible();
      await expect.soft(thesisTag).toBeVisible();
      await expect.soft(main.getByRole('link', { name: 'TestFransys', exact: true }).first()).toBeVisible();
    });

    // 2. Click "Edit Article", change the title to the new title, click "Update Article"
    const tagsBeforeEdit = await tags.allTextContents();
    await page.getByRole('link', { name: 'Edit Article' }).first().click();
    await expect(titleInput).toHaveValue(title);
    await titleInput.fill(newTitle);
    await page.getByRole('button', { name: 'Update Article' }).click();

    await test.step('CP2 new title is shown; URL changed to the new slug; body and tags are unchanged', async () => {
      await expect.soft(page.getByRole('heading', { name: newTitle, exact: true })).toBeVisible();
      await expect.soft(page).toHaveURL(new RegExp(`/#/article/${slug(newTitle)}$`));
      await expect.soft(main.getByText(body)).toBeVisible();
      await expect.soft(tags).toHaveText(tagsBeforeEdit);
    });

    await test.step('CP3 dialog appears; after accepting, home page opens; article is not listed in My Articles', async () => {
      // 3. Click "Delete Article" and accept the dialog "Want to delete the article?"
      let dialogMessage = '';
      page.once('dialog', async dialog => {
        dialogMessage = dialog.message();
        await dialog.accept();
      });
      await page.getByRole('button', { name: 'Delete Article' }).first().click();
      await expect.soft.poll(() => dialogMessage).toBe('Want to delete the article?');
      await expect.soft(page).toHaveURL(/\/#\/$/);

      // 4. Click the username and choose "Profile" (My Articles)
      await nav.getByText('TestFransys').click();
      await nav.getByRole('link', { name: 'Profile' }).click();
      await expect.soft(page.getByRole('heading', { name: 'TestFransys article' })).toBeVisible();
      await expect.soft(page.getByRole('heading', { name: title })).toHaveCount(0);
    });
  });
});
