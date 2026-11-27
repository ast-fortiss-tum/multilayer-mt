import { test, expect, login } from './support/bludit';

// BEWT: tests.AddSiteSocialTest
test('add site social', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*General\s*$/ }).first().click();
  await page.locator('#nav-social-tab').click();
  await page.locator('[name="instagram"]').fill('https://instagram.com/bludit595159516');
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await expect(page.locator('[name="instagram"]')).toHaveValue('https://instagram.com/bludit595159516');
});
