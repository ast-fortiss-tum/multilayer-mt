import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_AddEmptyCourseTest
test('add empty course', async ({ page }) => {
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create course', exact: true }).click();
  await page.locator("[name='changeProperties']").click();
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
