import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddEmptyCategory
test('add empty category', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Configure this project\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Categories\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Add a new category\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="modal-content"]/form/div/div/button').click();
  await expect(page.locator('.form-errors').first()).toHaveText('The name is required');
});
