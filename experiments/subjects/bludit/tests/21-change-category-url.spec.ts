import { test, expect, login } from './support/bludit';

// BEWT: tests.ChangeCategoryUrlTest
test('change category url', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Categories\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Category001\s*$/ }).first().click();
  await page.locator('#jsnewKey').fill('aaanewurl001');
  await page.locator('[name="save"]').click();
  await expect(page.locator('xpath=/html/body/div[3]/div/div[2]/table/tbody/tr[1]/td[2]/a')).toHaveText('/category/aaanewurl001');
});
