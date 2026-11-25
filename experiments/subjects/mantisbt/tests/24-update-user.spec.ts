import { test, expect, login } from './support/mantis';

// BEWT: base.UpdateUserTest
test('update user', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Users\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*username001\s*$/ }).first().click();
  await page.locator('#edit-realname').fill('username002');
  await page.locator('xpath=//*[@id="edit-user-form"]/div/div[2]/div[2]/input').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('#edit-realname')).toHaveValue('username002');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
