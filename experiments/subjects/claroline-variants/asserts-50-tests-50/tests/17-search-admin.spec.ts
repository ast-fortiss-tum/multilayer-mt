import { test, expect, login, uid, ADMIN } from './support/claro';

// BEWT: Claroline_SearchAdminTest
test.skip('search admin', async ({ page, setup }) => {
  const name = `testuser3${uid()}`;
  await setup.createUser({ lastname: name, firstname: name, username: name, role: 'platformAdmin' });
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Advanced', exact: true }).first().click();
  await page.locator('#lastName').fill(name);
  await page.locator('#action').selectOption({ label: 'Platform administrator' });
  await page.locator('input.claroButton').click();
  await expect(page.locator('#L0')).toHaveText(name);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
