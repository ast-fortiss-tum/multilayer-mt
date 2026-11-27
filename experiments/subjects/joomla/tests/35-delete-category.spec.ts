import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.DeleteCategory
test('delete category', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('a:visible', { hasText: /^\s*Article Categories\s*$/ }).first().click();
  await admin.locator('#cb2').click();
  await admin.locator('xpath=//*[@id="toolbar-status-group"]/button').click();
  await admin.locator('xpath=//*[@id="status-group-children-trash"]/button').click();
  await expect(admin.locator('.alert-message').first()).toHaveText('Category trashed.');
  await expect(admin.locator('#categoryList')).not.toContainText('Test Category 001');
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
