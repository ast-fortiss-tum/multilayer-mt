import { test, expect, login } from './support/kanboard';

// BEWT: tests.EditProfile
test('edit profile', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Settings\s*$/ }).first().click();
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Users management\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*admin\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Edit profile\s*$/ }).first().click();
  await page.locator('#form-email').fill('admin@kanboard.com');
  await page.locator('xpath=//*[@id="user-section"]/div[2]/form/div/div/button').click();
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[1]/li[3]/strong')).toHaveText('admin@kanboard.com');
});
