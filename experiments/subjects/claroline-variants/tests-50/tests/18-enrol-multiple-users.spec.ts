import { test, expect, login, uid, ADMIN, HOME } from './support/claro';

// BEWT: Claroline_EnrolMultipleUsersTest
test.skip('enrol multiple users', async ({ page, setup }) => {
  const base = `testuser${uid()}`;
  const users = [];
  for (const [n, role] of [[1, 'student'], [2, 'courseManager'], [3, 'platformAdmin']] as const) {
    users.push(await setup.createUser({ lastname: `${base}${n}`, firstname: `${base}${n}`, username: `${base}${n}`, role }));
  }
  const course = await setup.createCourse();
  // BEWT: user001 has been enrolled in Course001 since EnrolUserTest (6).
  const user001 = await setup.createUser();
  await setup.enrol(user001.username, course);
  await login(page, users[0].username);
  await page.getByRole('link', { name: 'Enrol on a new course', exact: true }).click();
  await page.locator('#coursesearchbox_keyword').fill(course.title);
  await page.locator("button[type='submit']").first().click();
  await page.locator('img.enrolment').first().click();
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
  await page.goto(HOME);
  await login(page, users[1].username);
  await page.getByRole('link', { name: 'Enrol on a new course', exact: true }).click();
  await page.locator('#coursesearchbox_keyword').fill(course.title);
  await page.locator("button[type='submit']").first().click();
  await page.locator('img.enrolment').first().click();
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
  await page.goto(HOME);
  await login(page, users[2].username);
  await page.getByRole('link', { name: 'Enrol on a new course', exact: true }).click();
  await page.locator('#coursesearchbox_keyword').fill(course.title);
  await page.locator("button[type='submit']").first().click();
  await page.locator('img.enrolment').first().click();
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
  await page.goto(HOME);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLUSR').click();
  await expect(page.locator('body')).toContainText(`${base}1`);
  await expect(page.locator('body')).toContainText(`${base}2`);
  await expect(page.locator('body')).toContainText(`${base}3`);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
