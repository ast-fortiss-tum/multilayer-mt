import { test, expect, login, MESSAGE } from './support/claro';

// BEWT: Claroline_EnrolPasswordCourseWrongPasswordUserTest
test.skip('enrol password course wrong password user', async ({ page, setup }) => {
  const user = await setup.createUser();
  const course = await setup.createCourse({ registration: 'key' });
  await login(page, user.username);
  await page.getByRole('link', { name: 'Enrol on a new course', exact: true }).click();
  await page.locator('#coursesearchbox_keyword').fill(course.title);
  await page.locator("button[type='submit']").first().click();
  await page.locator('img.enrolment').first().click();
  await page.locator("[name='registrationKey']").fill('0v3rtlyC0mpl1c4t3dPsW');
  await page.locator("input[type='submit']").first().click();
  await expect(page.locator(MESSAGE)).toHaveText('Invalid enrolment key given');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
