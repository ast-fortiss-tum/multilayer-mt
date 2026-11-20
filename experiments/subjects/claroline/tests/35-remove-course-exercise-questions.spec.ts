import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_RemoveCourseExerciseQuestionsTest
test('remove course exercise questions', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await setup.createExercise(course);
  await setup.addQuestions(course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.locator("xpath=(//img[@alt='Modify'])[2]").click();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").first().click();
  await page.reload();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").first().click();
  await page.reload();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").first().click();
  await page.reload();
  await expect(page.locator('body')).not.toContainText('Question 1');
  await expect(page.locator('body')).not.toContainText('Question 2');
  await expect(page.locator('body')).not.toContainText('Question 3');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
