import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.DeleteFieldGroup
test.skip('delete field group', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('xpath=//*[@id="menu12"]/li[2]/a').click();
  await admin.locator('xpath=//*[@id="collapse1"]/li[6]/a/span').click();
  await admin.locator('xpath=/html/body/div[1]/div[2]/section/div/div/main/form/div/div/div/table/tbody/tr[1]/td[1]/input').click();
  await admin.locator('xpath=//*[@id="toolbar-status-group"]/button').click();
  await admin.locator('xpath=//*[@id="status-group-children-trash"]/button').click();
  await expect(admin.locator('xpath=//*[@id="fieldgroupList"]/tbody/tr[1]/th/div/a').filter({ hasText: 'Test Group 000' })).toHaveCount(0);
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
