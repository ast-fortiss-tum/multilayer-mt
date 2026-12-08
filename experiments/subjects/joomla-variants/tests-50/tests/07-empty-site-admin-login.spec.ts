import { test, expect, login } from './support/joomla';

// BEWT: base.EmptySiteAdminLogin
test('empty site admin login', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#btn-login-submit').click();
  await expect(admin.locator('xpath=//*[@id="form-login"]/fieldset/div[1]/label/span')).toHaveText('Please fill in this field');
  await expect(admin.locator('xpath=//*[@id="form-login"]/fieldset/div[2]/label/span')).toHaveText('Please fill in this field');
});
