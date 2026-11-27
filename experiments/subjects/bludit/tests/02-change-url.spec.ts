import { test, expect, login } from './support/bludit';

// BEWT: tests.ChangeUrlTest
test('change url', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="pages"]/table/tbody/tr[1]/td[3]/a[2]').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#nav-seo-tab').click();
  await page.locator('#jsslug').fill('new-post-url');
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#jsbuttonSave').click();
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="pages"]/table/tbody/tr[1]/td[2]/a')).toHaveText('/new-post-url');
});
