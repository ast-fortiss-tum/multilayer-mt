import { test, expect, login, ADMIN, MESSAGE } from './support/claro';

// BEWT: Claroline_SearchAndRemovePasswordCourseTest
test.skip('search and remove password course', async ({ page, setup }) => {
  const course = await setup.createCourse({ registration: 'key' });
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator("form[name='searchCourse'] > small > a").click();
  await page.locator('#intitule').fill(course.title);
  await page.locator('#subscription_key').click();
  await page.locator('input.claroButton').click();
  // [asserts-50-tests-50] assertion removed
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").click();
  await expect(page.locator(MESSAGE)).toHaveText('The course has been successfully deleted');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
