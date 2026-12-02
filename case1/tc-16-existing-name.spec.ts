import { test, expect } from '@playwright/test';

test('TC-16 Sign up with existing name', async ({ page }) => {
await page.goto('http://localhost:3000');
const n = Math.random();

await test.step('CP1 an error message that mentions the name is already used', async () => {

   await page.getByRole('link', { name: 'Sign up' }).click();
   await page.getByRole('textbox',{name:'Your name'}).fill('TestFransys');
   await page.getByRole('textbox',{name:'Email'}).fill(`testfransys_${n}@gmail.com`);
   await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
   await page.getByRole('button', {name: 'Sign up'}).click();

   await expect.soft(page.getByText('Username is already used pick another')).toBeVisible();
   
  });
});