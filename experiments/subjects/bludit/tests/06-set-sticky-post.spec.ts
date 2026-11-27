import { test, expect, login } from './support/bludit';

// BEWT: tests.SetStickyPostTest
test('set sticky post', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="pages"]/table/tbody/tr[3]/td[3]/a[2]').click();
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#nav-advanced-tab').click();
  await page.locator('#jstypeSelector').selectOption({ label: 'Sticky' });
  await page.locator('#jsoptionsSidebar').click();
  await page.locator('#jsbuttonSave').click();
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('#sticky-tab').click();
  await expect(page.locator('xpath=//*[@id="sticky"]/table/tbody/tr/td[1]/div[1]/a').first()).toHaveText('Set up your new site');
});
