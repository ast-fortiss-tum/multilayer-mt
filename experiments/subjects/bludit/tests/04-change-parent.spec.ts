import { test, expect, login } from './support/bludit';

// BEWT: tests.ChangeParentTest
test('change parent', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="pages"]/table/tbody/tr[1]/td[3]/a[2]').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#nav-advanced-tab').click();
  await page.locator('xpath=//*[@id="nav-advanced"]/div[5]/span/span[1]/span').click();
  await page.locator('xpath=/html/body/span/span/span[1]/input').fill('Create your own content');
  await expect(page.locator('xpath=//*[@id="select2-jsparent-results"]/li')).toHaveText('Create your own content');
  await page.locator('xpath=//*[@id="select2-jsparent-results"]/li').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#jsbuttonSave').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#nav-advanced-tab').click();
  await expect(page.locator('xpath=//*[@id="select2-jsparent-container"]')).toHaveAttribute('title', 'Create your own content');
});
