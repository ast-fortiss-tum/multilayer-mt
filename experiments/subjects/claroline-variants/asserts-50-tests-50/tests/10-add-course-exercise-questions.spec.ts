import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_AddCourseExerciseQuestionsTest
test.skip('add course exercise questions', async ({ page, setup }) => {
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
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table/tbody/tr[1]/td[2]")).toHaveText('Question 1');
  // [asserts-50-tests-50] assertion removed
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table/tbody/tr[3]/td[2]")).toHaveText('Question 3');
  // [asserts-50-tests-50] assertion removed
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table/tbody/tr[2]/td[4]")).toHaveText('True/False');
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table/tbody/tr[3]/td[4]")).toHaveText('Multiple choice (Multiple answers)');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
