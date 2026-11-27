import { test, expect, login } from './support/bludit';

// BEWT: tests.AssignCategoryTest
test('assign category', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="pages"]/table/tbody/tr[1]/td[3]/a[2]').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#jscategory').selectOption({ label: 'Category001' });
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#jsbuttonSave').click();
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="pages"]/table/tbody/tr[1]/td[3]/a[2]').click();
  await page.locator('#jsoptionsSidebar').click();
  await expect(page.locator('#jscategory option:checked')).toHaveText('Category001');
});
