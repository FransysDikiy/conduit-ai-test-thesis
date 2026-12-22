import { test, expect } from '@playwright/test';

test('TC-14 Update picture,name,bio', async ({ page }) => {
  await page.goto('http://localhost:3000'); 
  const n = Math.random();
  const username = `Test_${n}`;
  const email = `test_${n}@gmail.com`;
  await page.getByRole('link', { name: 'Sign up' }).click();
  await page.getByRole('textbox',{name:'Your name'}).fill(username);
  await page.getByRole('textbox',{name:'Email'}).fill(email);
  await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
  await page.getByRole('button', {name: 'Sign up'}).click();

  await test.step('CP1 the navigation shows TestNew_<n>, and its pictures address is the test picture URL', async () => {
    await page.getByRole('banner').getByText(username).click();
    await page.getByRole('link', { name: 'Settings' }).click();
    await page.getByRole('textbox', { name: 'URL of profile picture' }).fill('https://cataas.com/cat/cute');
    await page.getByRole('textbox', { name: 'Your Name' }).fill(`TestNew_${n}`);
    await page.getByRole('textbox', { name: 'Short bio about you' }).fill('QA rules');
    await page.getByRole('button', { name: 'Update Settings' }).click();

    await expect.soft(page.getByRole('banner').getByText(`TestNew_${n}`)).toBeVisible();
    await expect.soft(page.getByRole('banner').getByRole('img')).toHaveAttribute('src', 'https://cataas.com/cat/cute');
    });

  await test.step('CP2 the profile page /profile/TestNew_<n> shows the bio "QA rules" and a picture', async () => {
    await page.getByRole('banner').getByText(`TestNew_${n}`).click();
    await page.getByRole('link', { name: 'Profile' }).click();

    await expect.soft(page.getByRole('img', { name: `TestNew_${n}` }).nth(1)).toHaveAttribute('src', 'https://cataas.com/cat/cute');
    await expect.soft(page.getByRole('heading', { name: `TestNew_${n}`})).toBeVisible();
    await expect.soft(page.getByText('QA rules')).toBeVisible();
  });

   await test.step('CP3 login with the unchanged password succeeds', async () => {
      await page.getByRole('banner').getByText(`TestNew_${n}`).click();
      await page.getByRole('link', { name: 'Logout' }).click();
      await page.getByRole('link', { name: 'Sign in' }).click();
      await page.getByRole('textbox',{name:'Email'}).fill(email);
      await page.getByRole('textbox',{name:'Password'}).fill('Test12345');
      await page.getByRole('button', { name: 'Sign in' }).click();

      await expect.soft(page.getByText(`TestNew_${n}`)).toBeVisible();
      await expect.soft(page.getByRole('link', { name: 'New Article' })).toBeVisible();

    });

  });
   
  
   