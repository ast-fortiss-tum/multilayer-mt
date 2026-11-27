import { test, expect, login } from './support/bludit';

// BEWT: tests.DeleteCategoryTest
test('delete category', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Categories\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Category001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button[2]').click();
  await page.locator('xpath=//*[@id="jsdeleteModal"]/div/div/div[2]/button[2]').click();
  await expect(page.locator('xpath=/html/body/div[3]/div/div[2]/table')).not.toContainText('Category001');
});
