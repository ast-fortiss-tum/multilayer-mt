import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_RemoveUserTest
test.skip('remove user', async ({ page, setup }) => {
  const user = await setup.createUser();
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_user').fill(user.username);
  await page.locator("input[type='submit']").first().click();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").click();
  await page.reload();
  await expect(page.locator('body')).not.toContainText(user.lastname);
  await expect(page.locator('body')).not.toContainText(user.firstname);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
