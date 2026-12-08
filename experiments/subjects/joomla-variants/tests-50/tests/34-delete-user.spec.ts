import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.DeleteUser
test('delete user', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('xpath=//*[@id="cpanel-modules"]/div/div/div[1]/div/div[2]/nav/ul/li[1]/ul/li[1]/a').click();
  await admin.locator('#cb1').click();
  admin.on('dialog', (d) => d.accept());
  await admin.locator('xpath=//*[@id="toolbar-status-group"]/button').click();
  await admin.locator('xpath=//*[@id="status-group-children-delete"]/button').click();
  await expect(admin.locator('.alert-message').first()).toHaveText('User deleted.');
  await expect(admin.locator('#userList')).not.toContainText('Test User');
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
