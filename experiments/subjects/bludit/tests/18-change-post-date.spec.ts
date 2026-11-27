import { test, expect, login } from './support/bludit';

// BEWT: tests.ChangePostDateTest
test('change post date', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="pages"]/table/tbody/tr[1]/td[3]/a[2]').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#nav-advanced-tab').click();
  await page.locator('#jsdate').fill('2022-08-03 14:42:26');
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#jsbuttonSave').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#nav-advanced-tab').click();
  await expect(page.locator('#jsdate')).toHaveValue('2022-08-03 14:42:26');
});
