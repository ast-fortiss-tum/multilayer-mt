import { test, expect, login } from './support/mantis';

// BEWT: base.LogoutTest
test('logout', async ({ page }) => {
  await login(page);
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
  await expect(page.locator('.btn').first()).toBeVisible();
});
