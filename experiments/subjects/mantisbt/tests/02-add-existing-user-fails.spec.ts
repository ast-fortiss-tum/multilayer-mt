import { test, expect, login } from './support/mantis';

// BEWT: base.AddExistingUserFailsTest
test('add existing user fails', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Users\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="manage-user-div"]/div[1]/a').click();
  await page.locator('[name="username"]').fill('username001');
  await page.locator('[name="realname"]').fill('username001');
  await page.locator('[name="email"]').fill('username@username.it');
  await page.locator('[name="access_level"]').selectOption({ label: 'updater' });
  await page.locator('xpath=//*[@id="manage-user-create-form"]/div/div[3]/input').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/p[2]')).toHaveText('That username is already being used. Please go back and select another one.');
});
