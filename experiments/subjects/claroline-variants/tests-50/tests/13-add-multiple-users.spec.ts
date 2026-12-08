import { test, expect, login, uid, ADMIN, PASSWORD } from './support/claro';

// BEWT: Claroline_AddMultipleUsersTest
test.skip('add multiple users', async ({ page, setup }) => {
  const base = `testuser${uid()}`;
  for (const n of [1, 2, 3]) setup.trackUser(`${base}${n}`);
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create user', exact: true }).click();
  await page.locator('#lastname').fill(`${base}1`);
  await page.locator('#firstname').fill(`${base}1`);
  await page.locator('#username').fill(`${base}1`);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#password_conf').fill(PASSWORD);
  await page.locator('#student').click();
  await page.locator('#applyChange').click();
  await page.getByRole('link', { name: 'Create another new user', exact: true }).click();
  await page.locator('#lastname').fill(`${base}2`);
  await page.locator('#firstname').fill(`${base}2`);
  await page.locator('#username').fill(`${base}2`);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#password_conf').fill(PASSWORD);
  await page.locator('#courseManager').click();
  await page.locator('#applyChange').click();
  await page.getByRole('link', { name: 'Create another new user', exact: true }).click();
  await page.locator('#lastname').fill(`${base}3`);
  await page.locator('#firstname').fill(`${base}3`);
  await page.locator('#username').fill(`${base}3`);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#password_conf').fill(PASSWORD);
  await page.locator('#platformAdmin').click();
  await page.locator('#applyChange').click();
  await page.getByRole('link', { name: 'Back to admin page', exact: true }).click();
  await page.getByRole('link', { name: 'User list', exact: true }).click();
  await expect(page.locator('body')).toContainText(`${base}1`);
  await expect(page.locator('body')).toContainText(`${base}2`);
  await expect(page.locator('body')).toContainText(`${base}3`);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
