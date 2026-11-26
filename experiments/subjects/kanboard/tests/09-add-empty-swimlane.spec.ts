import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddEmptySwimlane
test('add empty swimlane', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Configure this project\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Swimlanes\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Add a new swimlane\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="modal-content"]/form/div[2]/div/button').click();
  await expect(page.locator('.form-errors').first()).toHaveText('The name is required');
});
