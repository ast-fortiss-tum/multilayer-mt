import { test, expect, login } from './support/claro';

// BEWT: Claroline_LoginUserTest
test('login user', async ({ page, setup }) => {
  const user = await setup.createUser();
  await login(page, user.username);
  await expect(page.locator("xpath=//*[@id='userProfileBox']/h3/span")).toHaveText(`${user.firstname} ${user.lastname}`);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
