import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_SearchCourseTest
test('search course', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_course').fill(course.title);
  await page.locator("form[name='searchCourse'] > input[type='submit']").click();
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
