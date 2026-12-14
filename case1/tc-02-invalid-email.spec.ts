import { test, expect } from '@playwright/test';

test('TC-2 Sign up with invalid email', async ({ page }) => {
  await page.goto('http://localhost:3000'); 
  const n = Math.random();
  const username = `TestInvalid_${n}`;

  await test.step('CP1 the browser marks the Email field as invalid and does not send the form', async () => {
    // actions, then expect.soft checks
   await page.getByRole('link', { name: 'Sign up' }).click();
   await page.getByRole('textbox',{name:'Your name'}).fill(username);
   await page.getByRole('textbox',{name:'Email'}).fill('test1234');
   await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
   await page.getByRole('button', {name: 'Sign up'}).click();

   await expect.soft(page).toHaveURL(/\/#\/register$/);
   await expect.soft(page.locator('input[type="email"]:invalid')).toBeVisible();
   await expect.soft(page.getByRole('link', { name: 'Login' })).toBeVisible();
   
  });
  });