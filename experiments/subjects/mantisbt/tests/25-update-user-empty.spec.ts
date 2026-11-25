import { test, expect, login } from './support/mantis';

// BEWT: base.UpdateUserEmptyTest
test('update user empty', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Users\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*username001\s*$/ }).first().click();
  await page.locator('#edit-username').fill('');
  await page.locator('xpath=//*[@id="edit-user-form"]/div/div[2]/div[2]/input').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/p[2]')).toHaveText('That username is already being used. Please go back and select another one.');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
