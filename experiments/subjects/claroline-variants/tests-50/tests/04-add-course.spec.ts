import { test, expect, login, newCourse, ADMIN, MESSAGE } from './support/claro';

// BEWT: Claroline_AddCourseTest
test.skip('add course', async ({ page, setup }) => {
  const course = newCourse();
  setup.trackCourse(course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.getByRole('link', { name: 'Create course', exact: true }).click();
  await page.locator('#course_title').fill(course.title);
  await page.locator('#course_officialCode').fill(course.code);
  await page.locator('#mslist2').selectOption({ label: 'Sciences' });
  await page.locator('a.msremove > img').click();
  await page.locator('#mslist2').selectOption({ label: 'Economics' });
  await page.locator('a.msremove > img').click();
  await page.locator('#registration_true').click();
  await page.locator('#access_public').click();
  await page.locator("[name='changeProperties']").click();
  await expect(page.locator(MESSAGE)).toHaveText(`You have just created the course website : ${course.code}`);
  await page.getByRole('link', { name: 'Continue', exact: true }).click();
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
