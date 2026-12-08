import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_MakeCourseExerciseVisibleTest
test('make course exercise visible', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await setup.createExercise(course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  // [asserts-100] assertion removed
  await page.locator("xpath=(//img[@alt='Make visible'])[2]").click();
  // [asserts-100] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
