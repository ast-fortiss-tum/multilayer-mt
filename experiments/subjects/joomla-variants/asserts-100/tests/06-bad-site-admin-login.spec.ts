import { test, expect, login } from './support/joomla';

// BEWT: base.BadSiteAdminLogin
test('bad site admin login', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill('wrongpassword');
  await admin.locator('#btn-login-submit').click();
  // [asserts-100] assertion removed
});
