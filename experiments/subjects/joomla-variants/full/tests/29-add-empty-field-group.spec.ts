import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AddEmptyFieldGroup
test('add empty field group', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('xpath=//*[@id="menu12"]/li[2]/a').click();
  await admin.locator('xpath=//*[@id="collapse1"]/li[6]/a/span').click();
  await admin.locator('xpath=//*[@id="toolbar-new"]/button').click();
  await admin.locator('xpath=//*[@id="save-group-children-save"]/button').click();
  await expect(admin.locator('xpath=//*[@id="jform_title-lbl"]/span[2]')).toHaveText('Please fill in this field');
});
