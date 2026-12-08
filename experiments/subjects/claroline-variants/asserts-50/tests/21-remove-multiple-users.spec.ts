import { test, expect, login, uid, ADMIN, MESSAGE } from './support/claro';

// BEWT: Claroline_RemoveMultipleUsersTest
test('remove multiple users', async ({ page, setup }) => {
  const base = `testuser${uid()}`;
  const users = [];
  for (const [n, role] of [[1, 'student'], [2, 'courseManager'], [3, 'platformAdmin']] as const) {
    users.push(await setup.createUser({ lastname: `${base}${n}`, firstname: `${base}${n}`, username: `${base}${n}`, role }));
  }
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_user').fill(base);
  await page.locator("input[type='submit']").first().click();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").first().click();
  await page.reload();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").first().click();
  await page.reload();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").first().click();
  await page.reload();
  await expect(page.locator(MESSAGE)).toHaveText('Deletion of the user was done sucessfully');
  await expect(page.locator('body')).not.toContainText(`${base}1`);
  await expect(page.locator('body')).not.toContainText(`${base}2`);
  await expect(page.locator('body')).not.toContainText(`${base}3`);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
