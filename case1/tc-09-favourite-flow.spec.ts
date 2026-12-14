import { test, expect } from '@playwright/test';

test('TC-9 Favorite flow', async ({ page }) => {
await page.goto('http://localhost:3000');
await page.getByRole('link', { name: 'Sign in' }).click();
await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
await page.getByRole('button', { name: 'Sign in' }).click();

await test.step('CP1 the heart button becomes active and the counter goes up by 1', async () => {
   await page.getByRole('button', { name: 'Global Feed' }).click();
   await page.getByRole('link', { name: 'JohnQA article' }).click();
   await page.getByRole('button', { name: 'Favorite ( 0 )' }).first().click();

   await expect.soft(page.getByRole('button', { name: 'Favorite ( 1 )' }).first()).toBeVisible();

});

await test.step('CP2 JohnQA article" is listed in Favorited Articles', async () => {
    await page.getByText('TestFransys').click();
    await page.getByRole('link', { name: 'Profile' }).click();
    await page.getByRole('link', { name: 'Favorited Articles' }).click();

    await expect.soft(page.getByRole('link', { name: 'JohnQA article'})).toBeVisible();

});

await test.step('CP3 the counter goes down by 1 and the article is no longer in Favorited Articles', async () => {
    await page.getByRole('link', { name: 'JohnQA article' }).click();
    await page.getByRole('button', { name: 'Favorite ( 1 )' }).first().click();

    await expect.soft(page.getByRole('button', { name: 'Favorite ( 0 )' }).first()).toBeVisible();

    await page.getByText('TestFransys').click();
    await page.getByRole('link', { name: 'Profile' }).click();
    await page.getByRole('link', { name: 'Favorited Articles' }).click();

    await expect.soft(page.getByRole('link', { name: 'JohnQA article'})).toBeHidden();

});

});
