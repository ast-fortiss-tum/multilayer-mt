import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_SearchCourseTest
test.skip('search course', async ({ page, setup }) => {
  const course = await setup.createCourse();
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator('#search_course').fill(course.title);
  await page.locator("form[name='searchCourse'] > input[type='submit']").click();
  await expect(page.locator("xpath=//*[@id='claroBody']/table[2]/tbody/tr/td[2]")).toHaveText(course.title);
  await expect(page.locator('#L0')).toHaveText(course.code);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
