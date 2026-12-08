import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_SearchUserTest
test('search user', async ({ page, setup }) => {
  const user = await setup.createUser();
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_user').fill(user.username);
  await page.locator("input[type='submit']").first().click();
  await expect(page.locator('#L0')).toHaveText(user.lastname);
  await expect(page.locator("xpath=//*[@id='claroBody']/table[2]/tbody/tr/td[3]")).toHaveText(user.firstname);
  // [asserts-50-tests-50] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
