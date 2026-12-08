import { test, expect, login, ADMIN, MESSAGE } from './support/claro';

// BEWT: Claroline_AddEmptyUserTest
test.skip('add empty user', async ({ page }) => {
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create user', exact: true }).click();
  await page.locator('#lastname').fill('');
  await page.locator('#firstname').fill('');
  await page.locator('#username').fill('');
  await page.locator('#password').fill('');
  await page.locator('#password_conf').fill('');
  await page.locator('#student').click();
  await page.locator('#applyChange').click();
  await expect(page.locator(MESSAGE)).toHaveText('You left some required fields empty');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
