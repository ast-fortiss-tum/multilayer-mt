import { test, expect, login } from './support/joomla';

// BEWT: base.AdminLoginTest
test('admin login', async ({ page }) => {
  await login(page);
  // [asserts-100] assertion removed
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
