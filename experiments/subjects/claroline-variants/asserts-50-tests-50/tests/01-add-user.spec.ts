import { test, expect, login, uid, ADMIN, PASSWORD, MESSAGE } from './support/claro';

// BEWT: Claroline_AddUserTest
test.skip('add user', async ({ page, setup }) => {
  const id = uid();
  setup.trackUser(`user${id}`);
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create user', exact: true }).click();
  await page.locator('#lastname').fill(`Name${id}`);
  await page.locator('#firstname').fill(`Firstname${id}`);
  await page.locator('#username').fill(`user${id}`);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#password_conf').fill(PASSWORD);
  await page.locator('#student').click();
  await page.locator('#applyChange').click();
  await expect(page.locator(MESSAGE)).toHaveText('The new user has been sucessfully created');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
