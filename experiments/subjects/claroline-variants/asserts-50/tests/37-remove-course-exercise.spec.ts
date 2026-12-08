import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_RemoveCourseExerciseTest
test('remove course exercise', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await setup.createExercise(course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await expect(page.locator('body')).toContainText('Exercise 001');
  page.once('dialog', (d) => d.accept());
  await page.locator("xpath=(//img[@alt='Delete'])[2]").click();
  await page.reload();
  await expect(page.locator('body')).not.toContainText('Exercise 001');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
