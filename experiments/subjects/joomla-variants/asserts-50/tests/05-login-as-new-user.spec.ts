import { test, expect } from './support/joomla';

// BEWT: base.LoginAsNewUser
test('login as new user', async ({ page }) => {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('#username').fill('tuser01');
  await page.locator('#password').fill('tpassword');
  await page.locator('.btn-primary').first().click();
  await expect(page.locator('xpath=//*[@id="users-profile-core"]/dl/dd[1]')).toHaveText('Test User');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
