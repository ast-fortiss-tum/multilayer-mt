import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddLocalUser_EmptyUsername
test('add user with empty username', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Users management\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*New user\s*$/ }).first().click();
  await page.locator('#form-name').fill('User2');
  await page.locator('#form-email').fill('user2@gmail.com');
  await page.locator('#form-password').fill('test123');
  await page.locator('#form-confirmation').fill('test123');
  await page.locator('xpath=//*[@id="modal-content"]/form/div[2]/div/button').click();
  await expect(page.locator('xpath=//*[@id="modal-content"]/form/div[1]/div[1]/fieldset[1]/ul')).toHaveText('The username is required');
});
