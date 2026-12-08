import { test, expect, login } from './support/joomla';

// BEWT: base.AdminLoginTest
test.skip('admin login', async ({ page }) => {
  await login(page);
  await expect(page.locator('xpath=//*[@id="users-profile-core"]/dl/dd[1]')).toHaveText('Super User');
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
