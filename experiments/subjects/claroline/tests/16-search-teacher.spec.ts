import { test, expect, login, uid, ADMIN } from './support/claro';

// BEWT: Claroline_SearchTeacherTest
test('search teacher', async ({ page, setup }) => {
  const name = `testuser2${uid()}`;
  await setup.createUser({ lastname: name, firstname: name, username: name, role: 'courseManager' });
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Advanced', exact: true }).first().click();
  await page.locator('#lastName').fill(name);
  await page.locator('#action').selectOption({ label: 'Course creator' });
  await page.locator('input.claroButton').click();
  await expect(page.locator('#L0')).toHaveText(name);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
