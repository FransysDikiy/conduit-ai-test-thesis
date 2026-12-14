import { test, expect } from '@playwright/test';

test('TC-10 Follow flow', async ({ page }) => {
await page.goto('http://localhost:3000');
await page.getByRole('link', { name: 'Sign in' }).click();
await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
await page.getByRole('textbox', { name: 'Password' }).fill('Test12345');
await page.getByRole('button', { name: 'Sign in' }).click();

await test.step('CP1 the button changes to "Unfollow JohnQA" and the follower counter goes up by 1', async () => {
   await page.getByRole('button', { name: 'Global Feed' }).click();
   await page.getByRole('link', { name: 'JohnQA article' }).click();
   await page.getByRole('button', { name: 'Follow JohnQA ( 0 )' }).first().click();

   await expect.soft(page.getByRole('button', { name: 'Unfollow JohnQA ( 1 )' }).first()).toBeVisible();
});

await test.step('CP2 "JohnQA article" is listed in Your Feed', async () => {
   await page.getByRole('link', { name: 'Home' }).click();
  
   await expect.soft(page.getByRole('link', { name: 'JohnQA article' })).toBeVisible();
});

await test.step('CP3 he button changes back to "Follow JohnQA"; JohnQA\'s articles are no longer in Your Feed', async () => {
   await page.getByRole('link', { name: 'JohnQA article' }).click();
   await page.getByRole('button', { name: 'Unfollow JohnQA ( 1 )' }).first().click();

   await expect.soft(page.getByRole('button', { name: ' Follow JohnQA ( 0 )' }).first()).toBeVisible();
   
   await page.getByRole('link', { name: 'Home' }).click();

   await expect.soft(page.getByRole('link', { name: 'JohnQA article' })).toBeHidden();
});
});