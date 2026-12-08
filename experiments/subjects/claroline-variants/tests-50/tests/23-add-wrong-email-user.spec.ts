import { test, expect, login, ADMIN, PASSWORD, MESSAGE } from './support/claro';

// BEWT: Claroline_AddWrongEmailUserTest
test('add wrong email user', async ({ page }) => {
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create user', exact: true }).click();
  await page.locator('#lastname').fill('user');
  await page.locator('#firstname').fill('user');
  await page.locator('#username').fill('user');
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#password_conf').fill(PASSWORD);
  await page.locator('#email').fill('email');
  await page.locator('#student').click();
  await page.locator('#applyChange').click();
  await expect(page.locator(MESSAGE)).toHaveText('The email address is not valid');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
