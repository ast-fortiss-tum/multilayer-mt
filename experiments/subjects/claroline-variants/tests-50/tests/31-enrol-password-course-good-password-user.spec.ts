import { test, expect, login, PASSWORD, MESSAGE } from './support/claro';

// BEWT: Claroline_EnrolPasswordCourseGoodPasswordUserTest
test.skip('enrol password course good password user', async ({ page, setup }) => {
  const user = await setup.createUser();
  const course = await setup.createCourse({ registration: 'key' });
  await login(page, user.username);
  await page.getByRole('link', { name: 'Enrol on a new course', exact: true }).click();
  await page.locator('#coursesearchbox_keyword').fill(course.title);
  await page.locator("button[type='submit']").first().click();
  await page.locator('img.enrolment').first().click();
  await page.locator("[name='registrationKey']").fill(PASSWORD);
  await page.locator("input[type='submit']").first().click();
  await expect(page.locator(MESSAGE)).toHaveText("You've been enrolled on the course");
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
