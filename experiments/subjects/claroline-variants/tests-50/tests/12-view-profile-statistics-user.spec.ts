import { test, expect, login } from './support/claro';

// BEWT: Claroline_ViewProfileStatisticsUserTest
test('view profile statistics user', async ({ page, setup }) => {
  const user = await setup.createUser();
  const course = await setup.createCourse();
  await setup.enrol(user.username, course);
  await setup.createFullExercise(course);
  await setup.doExercise(user.username, course, [1, 1, 1]);
  await login(page, user.username);
  await page.getByRole('link', { name: 'Manage my account', exact: true }).click();
  await page.locator("xpath=//*[@id='claroBody']/div[1]/table/tbody/tr/td[2]/ul/li/a").click();
  await page.locator('#cidReq').selectOption({ label: course.title });
  await expect(page.locator("xpath=//*[@id='leftContent']/div[4]/div[1]/table/tbody/tr[1]/td[1]/a")).toHaveText('Exercise 001');
  await expect(page.locator("xpath=//*[@id='leftContent']/div[4]/div[1]/table/tbody/tr[1]/td[3]")).toHaveText('9');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
