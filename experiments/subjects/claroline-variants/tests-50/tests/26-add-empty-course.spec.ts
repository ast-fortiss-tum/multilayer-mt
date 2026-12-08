import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_AddEmptyCourseTest
test.skip('add empty course', async ({ page }) => {
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create course', exact: true }).click();
  await page.locator("[name='changeProperties']").click();
  await expect(page.locator("xpath=//*[@id='claroBody']/div[2]/div/span[1]")).toHaveText('Course title needed');
  await expect(page.locator("xpath=//*[@id='claroBody']/div[2]/div/span[2]")).toHaveText('Course code needed');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
