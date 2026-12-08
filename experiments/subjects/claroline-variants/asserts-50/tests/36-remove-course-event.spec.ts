import { test, expect, login, ADMIN, COURSE_MESSAGE } from './support/claro';

// BEWT: Claroline_RemoveCourseEventTest
test('remove course event', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await setup.addEvent(course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLCAL').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('link', { name: 'Clear up event list', exact: true }).click();
  await expect(page.locator(COURSE_MESSAGE)).toHaveText('All events deleted from the agenda');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
