import { test, expect, login, ADMIN, MESSAGE } from './support/claro';

// BEWT: Claroline_AddWrongPasswordUserTest
test('add wrong password user', async ({ page }) => {
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create user', exact: true }).click();
  await page.locator('#lastname').fill('user');
  await page.locator('#firstname').fill('user');
  await page.locator('#username').fill('user');
  await page.locator('#password').fill('0v3rtlyC0mpl1c4t3dPsW');
  await page.locator('#password_conf').fill('D1ff3r3nt_0v3rtlyC0mpl1c4t3dPsW');
  await page.locator('#student').click();
  await page.locator('#applyChange').click();
  await expect(page.locator(MESSAGE)).toHaveText('You typed two different passwords');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
