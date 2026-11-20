import { test, expect, login, MESSAGE } from './support/claro';

// BEWT: Claroline_EnrolUserTest
test('enrol user', async ({ page, setup }) => {
  const user = await setup.createUser();
  const course = await setup.createCourse();
  await login(page, user.username);
  await page.getByRole('link', { name: 'Enrol on a new course', exact: true }).click();
  await page.locator('#coursesearchbox_keyword').fill(course.title);
  await page.locator("button[type='submit']").first().click();
  await page.locator('img.enrolment').first().click();
  await expect(page.locator(MESSAGE)).toHaveText("You've been enrolled on the course");
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
