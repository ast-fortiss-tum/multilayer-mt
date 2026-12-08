import { test, expect, login, ADMIN } from './support/claro';

// BEWT: Claroline_SearchAllowedCourseTest
test.skip('search allowed course', async ({ page, setup }) => {
  const course = await setup.createCourse({ registration: 'allowed' });
  await login(page, ADMIN);
  await page.getByRole('link', { name: 'Platform administration', exact: true }).click();
  await page.locator("form[name='searchCourse'] > small > a").click();
  await page.locator('#intitule').fill(course.title);
  await page.locator('#subscription_allowed').click();
  await page.locator('input.claroButton').click();
  await expect(page.locator("xpath=//*[@id='claroBody']/table[2]/tbody/tr/td[2]")).toHaveText(course.title);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
