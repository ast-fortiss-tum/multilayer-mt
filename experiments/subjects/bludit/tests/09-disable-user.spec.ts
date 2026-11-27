import { test, expect, login } from './support/bludit';

// BEWT: tests.DisableUserTest
test('disable user', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Users\s*$/ }).first().click();
  await page.locator('xpath=/html/body/div[3]/div/div[2]/table/tbody/tr[2]/td[1]/a').click();
  await page.locator('#nav-security-tab').click();
  await page.locator('#jsdisableUser').click();
  await expect(page.locator('xpath=/html/body/div[3]/div/div[2]/table/tbody/tr[2]/td[4]')).toHaveText('Disabled');
});
