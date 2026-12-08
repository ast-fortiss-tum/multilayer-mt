import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AddMenuItem_EmptyMenuType
test.skip('add menu item, empty menu type', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('a:visible', { hasText: /^\s*Menus\s*$/ }).first().click();
  await admin.locator('a:visible', { hasText: /^\s*All Menu Items\s*$/ }).first().click();
  await admin.locator('.button-new').first().click();
  await admin.locator('#jform_title').fill('Test menu item');
  await admin.locator('#jform_menutype').selectOption({ label: 'Main Menu' });
  await admin.locator('.button-save').first().click();
  await expect(admin.locator('xpath=//*[@id="jform_type-lbl"]/span[2]')).toHaveText('Please fill in this field');
});
