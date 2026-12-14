import { test, expect } from '@playwright/test';

test('TC-1 Account Lifecycle', async ({ page }) => {
  await page.goto('http://localhost:3000'); 
  const n = Math.random();
  const username = `TestUser_${n}`;
  const email = `testuser_${n}@gmail.com`;

  await test.step('CP1 home page opens; navigation shows "New Article" and TestUser_<n>', async () => {
    // actions, then expect.soft checks
   await page.getByRole('link', { name: 'Sign up' }).click();
   await page.getByRole('textbox',{name:'Your name'}).fill(username);
   await page.getByRole('textbox',{name:'Email'}).fill(email);
   await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
   await page.getByRole('button', {name: 'Sign up'}).click();

   await expect.soft(page.getByText(username)).toBeVisible();
   await expect.soft(page.getByRole('link', { name: 'New Article' })).toBeVisible();
   
  });

   await test.step('CP2 navigation shows "Sign in" and "Sign up"; "New Article" is not shown', async () => {
     await page.getByText(username).click();
     await page.getByRole('link', { name: 'Logout' }).click();

     await expect.soft(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
     await expect.soft(page.getByRole('link', { name: 'Sign up' })).toBeVisible();
     await expect.soft(page.getByRole('link', { name: 'New Article' })).toBeHidden();

  });

  await test.step('CP3 home page opens; navigation shows TestUser_<n> again', async () => {
     await page.getByRole('link', { name: 'Sign in' }).click();
     await page.getByRole('textbox', { name: 'Email' }).fill(email);
     await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
     await page.getByRole('button', { name: 'Sign in' }).click();

     await expect.soft(page.getByText(username)).toBeVisible();
     await expect.soft(page.getByRole('link', { name: 'New Article' })).toBeVisible();

  });
});