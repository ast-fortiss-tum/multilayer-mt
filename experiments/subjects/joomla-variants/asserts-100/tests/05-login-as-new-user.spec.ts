import { test, expect } from './support/joomla';

// BEWT: base.LoginAsNewUser
test('login as new user', async ({ page }) => {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('#username').fill('tuser01');
  await page.locator('#password').fill('tpassword');
  await page.locator('.btn-primary').first().click();
  // [asserts-100] assertion removed
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
