import { test, expect, login } from './support/claro';

// BEWT: Claroline_DoCourseExerciseQuestionsTest
test('do course exercise questions', async ({ page, setup }) => {
  const user = await setup.createUser();
  const course = await setup.createCourse();
  await setup.enrol(user.username, course);
  await setup.createFullExercise(course);
  await login(page, user.username);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.getByRole('link', { name: 'Exercise 001', exact: true }).click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[1]/tr/td/table/tbody/tr[1]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[2]/tr/td/table/tbody/tr[1]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[3]/tr/td/table/tbody/tr[1]/td[1]/input").click();
  await page.locator("[name='cmdOk']").click();
  await expect(page.locator("xpath=//*[@id='courseRightContent']//form/div[1]/div/strong")).toHaveText('Your total score is 9/9');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
