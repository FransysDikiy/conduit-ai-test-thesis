import { test, expect } from '@playwright/test';

test('TC-4 Sign in with invalid password', async ({ page }) => {
  await page.goto('http://localhost:3000'); 

  await test.step('CP1 the browser marks the Email field as invalid and does not send the form', async () => {
    
     await page.getByRole('link', { name: 'Sign in' }).click();
     await page.getByRole('textbox', { name: 'Email' }).fill('test123@gmail.com');
     await page.getByRole('textbox',{name:'Password'}).fill('Wrong12345');
     await page.getByRole('button', { name: 'Sign in' }).click();

     await expect.soft(page.getByText('Wrong email/password')).toBeVisible();

  });
  });