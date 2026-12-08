import { test, expect, login } from './support/joomla';

// BEWT: base.SeeArchivedArticle
test('see archived article', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Home\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Test menu item\s*$/ }).first().click();
  await expect(page.locator('a', { hasText: /^\s*Your Modules\s*$/ }).first()).toBeAttached();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
