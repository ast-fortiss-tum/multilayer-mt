import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddLocalUser
test('add local user', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Users management\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*New user\s*$/ }).first().click();
  await page.locator('#form-username').fill('TestUser');
  await page.locator('#form-name').fill('User1');
  await page.locator('#form-email').fill('user@gmail.com');
  await page.locator('#form-password').fill('test123');
  await page.locator('#form-confirmation').fill('test123');
  await page.locator('xpath=//*[@id="modal-content"]/form/div[2]/div/button').click();
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[1]/li[1]/strong')).toHaveText('TestUser');
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[1]/li[2]/strong')).toHaveText('User1');
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[1]/li[3]/strong')).toHaveText('user@gmail.com');
});
