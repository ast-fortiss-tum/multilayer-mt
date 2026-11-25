import { test, expect, login } from './support/mantis';

// BEWT: base.DeleteUserTest
test('delete user', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Users\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*username001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="manage-user-delete-form"]/fieldset/span/input').click();
  await page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/form/input[4]').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('body')).not.toContainText('username001');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
