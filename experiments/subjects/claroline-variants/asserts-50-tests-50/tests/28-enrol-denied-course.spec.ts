import { test, expect, login } from './support/claro';

// BEWT: Claroline_EnrolDeniedCourseTest
test.skip('enrol denied course', async ({ page, setup }) => {
  const user = await setup.createUser();
  const course = await setup.createCourse({ registration: 'denied' });
  await login(page, user.username);
  await page.getByRole('link', { name: 'Enrol on a new course', exact: true }).click();
  await page.locator('#coursesearchbox_keyword').fill(course.title);
  await page.locator("button[type='submit']").first().click();
  await page.locator('img.enrolment').first().click();
  await expect(page.locator("xpath=//*[@id='claroBody']/div[1]/div[1]")).toHaveText('This course currently does not allow new enrolments (registration: close)');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
