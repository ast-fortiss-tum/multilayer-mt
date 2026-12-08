import { test, expect, login, ADMIN, COURSE_MESSAGE } from './support/claro';

// BEWT: Claroline_AddCourseExerciseTest
test('add course exercise', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.getByRole('link', { name: 'New exercise', exact: true }).click();
  await page.locator('#title').fill('Exercise 001');
  await page.locator("input[type='submit']").first().click();
  await expect(page.locator(COURSE_MESSAGE)).toHaveText('Exercise added');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
