import { test, expect, login } from './support/claro';

// BEWT: Claroline_LoginUserTest
test('login user', async ({ page, setup }) => {
  const user = await setup.createUser();
  await login(page, user.username);
  // [asserts-50-tests-50] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
