import { test, expect, login, ADMIN, MESSAGE } from './support/claro';

// BEWT: Claroline_SearchAndRemoveDeniedCourseTest
test('search and remove denied course', async ({ page, setup }) => {
  const course = await setup.createCourse({ registration: 'denied' });
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator("form[name='searchCourse'] > small > a").click();
  await page.locator('#intitule').fill(course.title);
  await page.locator('#subscription_denied').click();
  await page.locator('input.claroButton').click();
  // [asserts-50-tests-50] assertion removed
  page.once('dialog', (d) => d.accept());
  await page.locator("img[alt='Delete']").click();
  // [asserts-50-tests-50] assertion removed
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
