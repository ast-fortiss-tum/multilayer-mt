import { test, expect, login } from './support/bludit';

// BEWT: tests.SetFooterTest
test('set footer', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*General\s*$/ }).first().click();
  await page.locator('#nav-general-tab').click();
  await page.locator('[name="footer"]').fill('E2E Web testing benchmark');
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await expect(page.locator('[name="footer"]')).toHaveValue('E2E Web testing benchmark');
});
