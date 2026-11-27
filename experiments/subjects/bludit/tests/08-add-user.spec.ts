import { test, expect, login } from './support/bludit';

// BEWT: tests.AddUserTest
test('add user', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Users\s*$/ }).first().click();
  await page.locator('xpath=/html/body/div[3]/div/div[2]/a').click();
  await page.locator('#jsnew_username').fill('usertest');
  await page.locator('#jsnew_password').fill('usertest123');
  await page.locator('#jsconfirm_password').fill('usertest123');
  await page.locator('#jsemail').fill('user@test.com');
  await page.locator('#jsrole').selectOption({ label: 'Administrator' });
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await expect(page.locator('xpath=/html/body/div[3]/div/div[2]/table/tbody/tr[2]/td[1]/a')).toHaveText('usertest');
});
