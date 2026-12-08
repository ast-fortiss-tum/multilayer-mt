import { test, expect, login, ADMIN, COURSE_MESSAGE } from './support/claro';

// BEWT: Claroline_AddCourseEventTest
test('add course event', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLCAL').click();
  await page.getByRole('link', { name: 'Add an event', exact: true }).click();
  await page.locator('#title').fill('Exam 001');
  await page.locator('#fday').selectOption({ label: '31' });
  await page.locator('#fmonth').selectOption({ label: 'May' });
  await page.locator('#fyear').selectOption({ label: '2026' });
  await page.locator('#location').fill('Genoa');
  await page.locator("[name='submitEvent']").click();
  await expect(page.locator(COURSE_MESSAGE)).toHaveText('Event added to the agenda.');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
