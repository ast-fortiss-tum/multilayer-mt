import { test, expect, login } from './support/kanboard';

// BEWT: tests.ChangeBoardSettings
test('change board settings', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Settings\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Board settings\s*$/ }).first().click();
  await page.locator('#form-board_public_refresh_interval').fill('85');
  await page.locator('xpath=//*[@id="config-section"]/div[2]/form/div/button').click();
  await page.locator('a:visible', { hasText: /^\s*Application settings\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Board settings\s*$/ }).first().click();
  await expect(page.locator('#form-board_public_refresh_interval')).toHaveValue('85');
});
