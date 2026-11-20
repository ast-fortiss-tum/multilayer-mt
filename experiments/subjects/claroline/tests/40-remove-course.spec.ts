import { test, expect, login, ADMIN, MESSAGE } from './support/claro';

// BEWT: Claroline_RemoveCourseTest
test('remove course', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_course').fill(course.title);
  await page.locator("form[name='searchCourse'] > input[type='submit']").click();
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").click();
  await expect(page.locator(MESSAGE)).toHaveText('The course has been successfully deleted');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
