import { test, expect, login } from './support/kanboard';

// BEWT: tests.RemoveProject
test('remove project', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Configure this project\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Remove\s*$/ }).first().click();
  await page.locator('#modal-confirm-button').click();
  await expect(page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/span/a').filter({ hasText: /^\s*Test 2\s*$/ })).toHaveCount(0);
});
