import { test, expect } from './support/joomla';

// BEWT: base.EmptyLogin
test('empty login', async ({ page }) => {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
  // [asserts-100] assertion removed
});
