import { test, expect } from '@playwright/test';

test('TC-15 Change email and password → log in with the new ones', async ({ page }) => {
  await page.goto('http://localhost:3000'); 
  const n = Math.random();
  const username = `Test_${n}`;
  const email = `test_${n}@gmail.com`;
  await page.getByRole('link', { name: 'Sign up' }).click();
  await page.getByRole('textbox',{name:'Your name'}).fill(username);
  await page.getByRole('textbox',{name:'Email'}).fill(email);
  await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
  await page.getByRole('button', {name: 'Sign up'}).click();

  await test.step('CP1 login succeeds; the navigation shows Test_<n>', async () => {
    await page.getByRole('banner').getByText(`Test_${n}`).click();
    await page.getByRole('link', { name: 'Settings' }).click();
    await page.getByRole('textbox', { name: 'Email' }).fill(`testnew_${n}@gmail.com`);
    await page.getByRole('textbox', { name: 'Password' }).fill('NewPass123');
    await page.getByRole('button', { name: 'Update Settings' }).click();
    await page.getByRole('banner').getByText(`Test_${n}`).click();
    await page.getByRole('link', { name: 'Logout' }).click();
    await page.getByRole('link', { name: 'Sign in' }).click();
    await page.getByRole('textbox',{name:'Email'}).fill(`testnew_${n}@gmail.com`);
    await page.getByRole('textbox',{name:'Password'}).fill('NewPass123');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect.soft(page.getByText(`Test_${n}`)).toBeVisible();
    await expect.soft(page.getByRole('link', { name: 'New Article' })).toBeVisible();
  });
 await test.step('CP2 login fails with "Email not found sign in first', async () => {
   await page.getByRole('banner').getByText(`Test_${n}`).click();
   await page.getByRole('link', { name: 'Logout' }).click();
   await page.getByRole('link', { name: 'Sign in' }).click();
   await page.getByRole('textbox',{name:'Email'}).fill(email);
   await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
   await page.getByRole('button', {name: 'Sign in'}).click();

   await expect.soft(page.getByText('Email not found sign in first')).toBeVisible();

 });

});