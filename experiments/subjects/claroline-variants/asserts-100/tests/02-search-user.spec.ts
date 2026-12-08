import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_SearchUserTest
test('search user', async ({ page, setup }) => {
  const user = await setup.createUser();
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_user').fill(user.username);
  await page.locator("input[type='submit']").first().click();
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
