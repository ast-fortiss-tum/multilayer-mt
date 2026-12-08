import { test, expect, login, uid, ADMIN } from './support/claro';

// BEWT: Claroline_SearchMultipleUsersTest
test.skip('search multiple users', async ({ page, setup }) => {
  const base = `testuser${uid()}`;
  const users = [];
  for (const [n, role] of [[1, 'student'], [2, 'courseManager'], [3, 'platformAdmin']] as const) {
    users.push(await setup.createUser({ lastname: `${base}${n}`, firstname: `${base}${n}`, username: `${base}${n}`, role }));
  }
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_user').fill(base);
  await page.locator("input[type='submit']").first().click();
  await page.getByRole('link', { name: 'No.', exact: true }).click();
  await expect(page.locator('#L0')).toHaveText(`${base}1`);
  await expect(page.locator('#L1')).toHaveText(`${base}2`);
  await expect(page.locator('#L2')).toHaveText(`${base}3`);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
