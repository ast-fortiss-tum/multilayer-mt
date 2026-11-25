import { test, expect, login } from './support/mantis';

// BEWT: base.DeleteCategoryTest
test('delete category', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="categories"]/div/div[3]/div/div/table/tbody/tr[1]/td[3]/div/div[2]/form/button').click();
  await page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/form/input[5]').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('#categories')).not.toContainText('Category002');
});
