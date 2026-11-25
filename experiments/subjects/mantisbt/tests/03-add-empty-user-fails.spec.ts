import { test, expect, login } from './support/mantis';

// BEWT: base.AddEmptyUserFailsTest
test('add empty user fails', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Users\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="manage-user-div"]/div[1]/a').click();
  await page.locator('xpath=//*[@id="manage-user-create-form"]/div/div[3]/input').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/p[2]')).toHaveText('The username is invalid. Usernames may only contain Latin letters, numbers, spaces, hyphens, dots, plus signs and underscores.');
});
