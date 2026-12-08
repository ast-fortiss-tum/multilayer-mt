import { test, expect, login, ADMIN, PASSWORD, MESSAGE } from './support/claro';

// BEWT: Claroline_AddTwiceUserTest
test.skip('add twice user', async ({ page, setup }) => {
  const user = await setup.createUser();
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create user', exact: true }).click();
  await page.locator('#lastname').fill(user.lastname);
  await page.locator('#firstname').fill(user.firstname);
  await page.locator('#username').fill(user.username);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#password_conf').fill(PASSWORD);
  await page.locator('#student').click();
  await page.locator('#applyChange').click();
  await expect(page.locator(MESSAGE)).toHaveText('This username is already taken');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
