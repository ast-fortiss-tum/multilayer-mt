import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AddEmptyCategory
test.skip('add empty category', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('a:visible', { hasText: /^\s*Article Categories\s*$/ }).first().click();
  await admin.locator('.button-new').first().click();
  await admin.locator('.button-save').first().click();
  await expect(admin.locator('xpath=//*[@id="jform_title-lbl"]/span[2]')).toHaveText('Please fill in this field');
});
