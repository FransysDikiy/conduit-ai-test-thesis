import { test, expect } from '@playwright/test';

test('TC-3 Sign up with an existing email', async ({ page }) => {
  await page.goto('http://localhost:3000'); 
  
  await test.step('CP1 error "Email already exists.. try logging in" is shown on the sign-up page; the user is not logged in', async () => {
    // actions, then expect.soft checks
   await page.getByRole('link', { name: 'Sign up' }).click();
   await page.getByRole('textbox',{name:'Your name'}).fill('TestFransys2');
   await page.getByRole('textbox',{name:'Email'}).fill('test123@gmail.com');
   await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
   await page.getByRole('button', {name: 'Sign up'}).click();

   await expect.soft(page).toHaveURL(/\/#\/register/);
   await expect.soft(page.getByText('Email already exists.. try logging in')).toBeVisible();
   await expect.soft(page.getByRole('link', { name: 'Login' })).toBeVisible();
   
  });
});