import { test, expect, login } from './support/bludit';

// BEWT: tests.SeeCategoryArticlesTest
test('see category articles', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Categories\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*\/category\/aaanewurl001\s*$/ }).first().click();
  await expect(page.locator('xpath=/html/body/section/div/div/div/a/h2').first()).toHaveText('Create your own content');
});
