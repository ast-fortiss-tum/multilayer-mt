import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddEmptyTask
test('add empty task', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Test 2\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="main"]/div[1]/div[1]/div/a').click();
  await page.locator('xpath=//*[@id="dropdown"]/ul/li[3]/a').click();
  await page.locator('#form-title').fill('');
  await page.locator('xpath=//*[@id="modal-content"]/form/div/div[4]/div/div/button').click();
  await expect(page.locator('.form-errors').first()).toHaveText('The title is required');
});
