import { test, expect, login } from './support/bludit';

// BEWT: tests.ChangeHomeTest
test('change home', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*General\s*$/ }).first().click();
  await page.locator('#nav-advanced-tab').click();
  await page.locator('xpath=//*[@id="advanced"]/div[3]/div/span/span[1]/span').click();
  await page.locator('xpath=/html/body/span/span/span[1]/input').fill('Create your own content');
  await expect(page.locator('xpath=//*[@id="select2-jshomepage-results"]/li')).toHaveText('Create your own content');
  await page.locator('xpath=//*[@id="select2-jshomepage-results"]/li').click();
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await expect(page.locator('#select2-jshomepage-container')).toHaveAttribute('title', 'Create your own content');
});
