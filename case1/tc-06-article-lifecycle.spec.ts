import { test, expect } from '@playwright/test';

test('TC-6 Article Lifecycle', async ({ page }) => {
  await page.goto('http://localhost:3000'); 

  const n = Math.random();
  const articleName = `Lifecycle article${n}`;
  const articleEdit = `Lifecycle article${n} edited`;
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByRole('textbox',{name:'Email'}).fill('test123@gmail.com');
  await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
  await page.getByRole('button', {name: 'Sign in'}).click();

   await test.step('CP1 The article page opens at /article/ followed by the title. title, body, tags "qa" and "thesis" and author TestFransys are shown', async () => {
    // actions, then expect.soft checks
   await page.getByRole('button', { name: 'Global Feed' }).click();
   await page.getByRole('link', { name: 'New Article' }).click();
   await page.getByRole('textbox', { name: 'Article Title' }).fill(articleName);
   await page.getByRole('textbox', { name: 'What\'s this article about?'}).fill('Short description');
   await page.getByRole('textbox', { name: 'Write your article' }).fill('Article body text');
   await page.getByRole('textbox', { name: 'Enter tags' }).fill('qa,thesis');
   await page.getByRole('button', { name: 'Publish Article' }).click();

   await expect.soft(page).toHaveURL(/http:\/\/localhost:3000\/#\/article\//);
   await expect.soft(page.getByRole('heading', { name: 'Lifecycle article' })).toBeVisible();
   await expect.soft(page.getByText('Article body text')).toBeVisible();
   await expect.soft(page.getByRole('list').filter({ hasText: 'qa'})).toBeVisible();
   await expect.soft(page.getByRole('list').filter({ hasText: 'thesis'})).toBeVisible();
   await expect.soft(page.getByRole('link', { name: 'TestFransys' }).nth(1)).toBeVisible();

  });

  await test.step('CP2 The new title is shown; the URL changed to /article/ followed by the new title', async () => {
  const tagsBeforeEdit = await page.getByRole('main').getByRole('listitem').allTextContents();
  await page.getByRole('link', { name: 'Edit Article' }).first().click();
  await page.getByRole('textbox', { name: 'Article Title' }).fill(articleEdit);
  await page.getByRole('button', { name: 'Update Article' }).click();

  await expect.soft(page).toHaveURL(/http:\/\/localhost:3000\/#\/article\/lifecycle-article.*-edited/);
  await expect.soft(page.getByRole('heading', { name: articleEdit })).toBeVisible();
  await expect.soft(page.getByText('Article body text')).toBeVisible();
  await expect.soft(page.getByRole('main').getByRole('listitem')).toHaveText(tagsBeforeEdit);
  await expect.soft(page.getByRole('link', { name: 'TestFransys' }).nth(1)).toBeVisible();
  
  });

  await test.step('CP3 Deleting article', async () => {
    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: 'Delete Article' }).first().click();

    await expect.soft(page).toHaveURL('http://localhost:3000/#/');
    await expect.soft(page.getByText(articleEdit)).toBeHidden();
});








});