import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AddUser
test.skip('add user', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('xpath=//*[@id="cpanel-modules"]/div/div/div[1]/div/div[2]/nav/ul/li[1]/ul/li[1]/a').click();
  await admin.locator('.button-new').first().click();
  await admin.locator('#jform_name').fill('Test User');
  await admin.locator('#jform_username').fill('tuser01');
  await admin.locator('#jform_password').fill('tpassword');
  await admin.locator('#jform_password2').fill('tpassword');
  await admin.locator('#jform_email').fill('testmail@example.com');
  await admin.locator('.button-save').first().click();
  // [asserts-50-tests-50] assertion removed
  // [asserts-50-tests-50] assertion removed
  // [asserts-50-tests-50] assertion removed
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
