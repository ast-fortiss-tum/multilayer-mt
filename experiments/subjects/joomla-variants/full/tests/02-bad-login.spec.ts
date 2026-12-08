import { test, expect } from './support/joomla';

// BEWT: base.BadLogin
test('bad login', async ({ page }) => {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('#username').fill('administrator');
  await page.locator('#password').fill('wrongpassword');
  await page.locator('.btn-primary').first().click();
  await expect(page.locator('.alert-message').first()).toHaveText('Username and password do not match or you do not have an account yet.');
});
