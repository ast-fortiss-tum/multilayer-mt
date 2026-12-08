import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_MakeCourseExerciseVisibleTest
test('make course exercise visible', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await setup.createExercise(course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table/tbody/tr[2]/td[4]/a/img")).toHaveAttribute('alt', 'Make visible');
  await page.locator("xpath=(//img[@alt='Make visible'])[2]").click();
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table/tbody/tr[2]/td[4]/a/img")).toHaveAttribute('alt', 'Make invisible');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
