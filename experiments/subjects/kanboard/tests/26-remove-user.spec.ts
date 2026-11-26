import { test, expect, login } from './support/kanboard';

// BEWT: tests.RemoveUser
test('remove user', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Users management\s*$/ }).first().click();
  await page.locator('xpath=/html/body/section/div[3]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Remove\s*$/ }).first().click();
  await page.locator('#modal-confirm-button').click();
  await expect(page.locator('xpath=/html/body/section/div[3]/div[2]/div[1]/span/a').filter({ hasText: /^\s*remote1\s*$/ })).toHaveCount(0);
});
