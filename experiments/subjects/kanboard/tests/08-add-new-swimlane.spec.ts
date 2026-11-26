import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddNewSwimlane
test('add new swimlane', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Configure this project\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Swimlanes\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Add a new swimlane\s*$/ }).first().click();
  await page.locator('#form-name').fill('New Swimlane 3');
  await page.locator('xpath=//*[@id="modal-content"]/form/div[2]/div/button').click();
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/table/tbody/tr[2]/td[1]')).toContainText('New Swimlane 3');
});
