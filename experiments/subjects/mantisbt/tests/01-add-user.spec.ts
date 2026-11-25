import { test, expect, login } from './support/mantis';

// BEWT: base.AddUserTest
test('add user', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Users\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="manage-user-div"]/div[1]/a').click();
  await page.locator('[name="username"]').fill('username001');
  await page.locator('[name="realname"]').fill('username001');
  await page.locator('[name="email"]').fill('username@username.it');
  await page.locator('[name="access_level"]').selectOption({ label: 'updater' });
  await page.locator('xpath=//*[@id="manage-user-create-form"]/div/div[3]/input').click();
  await page.locator('a:visible', { hasText: /^\s*Manage Users\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[4]/div[2]/div[2]/div/table/tbody/tr[2]/td[1]/a')).toHaveText('username001');
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[4]/div[2]/div[2]/div/table/tbody/tr[2]/td[2]')).toHaveText('username001');
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[4]/div[2]/div[2]/div/table/tbody/tr[2]/td[3]')).toHaveText('username@username.it');
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[4]/div[2]/div[2]/div/table/tbody/tr[2]/td[4]')).toHaveText('updater');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
