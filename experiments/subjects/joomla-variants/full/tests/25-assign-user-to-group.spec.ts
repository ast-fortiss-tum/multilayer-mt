import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AssignUserToGroup
test('assign user to group', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('xpath=//*[@id="cpanel-modules"]/div/div/div[1]/div/div[2]/nav/ul/li[1]/ul/li[1]/a').click();
  await admin.locator('a', { hasText: /^\s*Test User\s*$/ }).first().click();
  await admin.locator('xpath=//*[@id="myTab"]/div/button[2]').click();
  await admin.locator('[id="1group_10"]').click();
  await admin.locator('xpath=//*[@id="save-group-children-save"]/button').click();
  await expect(admin.locator('xpath=//*[@id="userList"]/tbody/tr[2]/td[5]')).toContainText('Test Group 000');
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
