import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddNewCategory
test('add new category', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Configure this project\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Categories\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Add a new category\s*$/ }).first().click();
  await page.locator('#form-name').fill('New Category 2');
  await page.locator('xpath=//*[@id="modal-content"]/form/div/div/button').click();
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/table/tbody/tr[2]/td[1]')).toContainText('New Category 2');
});
