import { test, expect, login } from './support/bludit';

// BEWT: tests.AddCategoryTest
test('add category', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Categories\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Add a new category\s*$/ }).first().click();
  await page.locator('#jsname').fill('Category001');
  await page.locator('#jsdescription').fill('Description001');
  await page.locator('[name="save"]').click();
  await expect(page.locator('xpath=/html/body/div[3]/div/div[2]/table/tbody/tr[1]/td[1]/a')).toHaveText('Category001');
});
