import { test, expect, login, MESSAGE } from './support/claro';

// BEWT: Claroline_RemoveEnrolUserTest
test.skip('remove enrol user', async ({ page, setup }) => {
  const user = await setup.createUser();
  const course = await setup.createCourse();
  await setup.enrol(user.username, course);
  await login(page, user.username);
  await page.getByRole('link', { name: 'Remove course enrolment', exact: true }).click();
  page.once('dialog', (d) => d.accept());
  await page.locator('img.enrolment').first().click();
  await expect(page.locator(MESSAGE)).toHaveText('Your enrollment on the course has been removed');
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
});
