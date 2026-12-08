import { test, expect, login, uid, ADMIN } from './support/claro';

// BEWT: Claroline_RemoveEnrolMultipleUsersTest
test('remove enrol multiple users', async ({ page, setup }) => {
  const base = `testuser${uid()}`;
  const users = [];
  for (const [n, role] of [[1, 'student'], [2, 'courseManager'], [3, 'platformAdmin']] as const) {
    users.push(await setup.createUser({ lastname: `${base}${n}`, firstname: `${base}${n}`, username: `${base}${n}`, role }));
  }
  const course = await setup.createCourse();
  // BEWT: user001 has been enrolled in Course001 since EnrolUserTest (6).
  const user001 = await setup.createUser();
  await setup.enrol(user001.username, course);
  for (const u of users) await setup.enrol(u.username, course);
  await login(page, ADMIN);
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLUSR').click();
  page.once('dialog', (d) => d.accept());
  await page.locator("xpath=(//img[@alt='Unregister'])[2]").click();
  await page.reload();
  page.once('dialog', (d) => d.accept());
  await page.locator("xpath=(//img[@alt='Unregister'])[2]").click();
  await page.reload();
  page.once('dialog', (d) => d.accept());
  await page.locator("xpath=(//img[@alt='Unregister'])[2]").click();
  await page.reload();
  // BEWT checks testuser1 three times (sic).
  await expect(page.locator('body')).not.toContainText(`${base}1`);
  await expect(page.locator('body')).not.toContainText(`${base}1`);
  await expect(page.locator('body')).not.toContainText(`${base}1`);
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
