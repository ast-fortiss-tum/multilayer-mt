import { test, expect, login } from './support/joomla';

// BEWT: base.EmptySiteAdminLogin
test('empty site admin login', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#btn-login-submit').click();
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
});
