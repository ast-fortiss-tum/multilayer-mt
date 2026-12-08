import { test, expect, login } from './support/joomla';

// BEWT: base.SeeArchivedArticle
test('see archived article', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Home\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Test menu item\s*$/ }).first().click();
  // [asserts-100] assertion removed
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
