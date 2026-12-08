import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AddGroup
test('add group', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('xpath=//*[@id="menu12"]/li[5]/a').click();
  await admin.locator('xpath=//*[@id="collapse4"]/li[2]/a').click();
  await admin.locator('xpath=//*[@id="toolbar-new"]/button').click();
  await admin.locator('#jform_title').fill('Test Group 000');
  await admin.locator('xpath=//*[@id="save-group-children-save"]/button').click();
  await expect(admin.locator('xpath=//*[@id="groupList"]/tbody/tr[10]/th/a')).toHaveText('Test Group 000');
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
