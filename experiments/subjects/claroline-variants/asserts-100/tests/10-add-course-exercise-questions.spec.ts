import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_AddCourseExerciseQuestionsTest
test('add course exercise questions', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await setup.createExercise(course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.locator("xpath=(//img[@alt='Modify'])[2]").click();
  await page.getByRole('link', { name: 'New question', exact: true }).click();
  await page.locator('#title').fill('Question 1');
  await page.locator('#MCUA').click();
  await page.locator("input[type='submit']").first().click();
  await page.locator('#correct_1').click();
  await page.locator("[name='grade_1']").fill('3');
  await page.locator("[name='grade_2']").fill('-3');
  await page.locator("[name='cmdOk']").click();
  await page.getByRole('link', { name: 'New question', exact: true }).click();
  await page.locator('#title').fill('Question 2');
  await page.locator('#TF').click();
  await page.locator("input[type='submit']").first().click();
  await page.locator('#trueCorrect').click();
  await page.locator("[name='trueGrade']").fill('3');
  await page.locator("[name='falseGrade']").fill('-3');
  await page.locator("[name='cmdOk']").click();
  await page.getByRole('link', { name: 'New question', exact: true }).click();
  await page.locator('#title').fill('Question 3');
  await page.locator('#MCMA').click();
  await page.locator("input[type='submit']").first().click();
  await page.locator("[name='cmdAddAnsw']").click();
  await page.locator('#correct_1').click();
  await page.locator("[name='grade_1']").fill('3');
  await page.locator("[name='grade_2']").fill('0');
  await page.locator("[name='grade_3']").fill('-3');
  await page.locator("[name='cmdOk']").click();
  await page.getByRole('link', { name: 'Exercise 001', exact: true }).click();
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  // [asserts-100] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
