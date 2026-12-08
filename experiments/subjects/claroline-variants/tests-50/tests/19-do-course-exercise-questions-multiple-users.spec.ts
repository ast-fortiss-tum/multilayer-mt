import { test, expect, login, uid, ADMIN, PASSWORD, HOME } from './support/claro';

// BEWT: Claroline_DoCourseExerciseQuestionsMultipleUsersTest
test.skip('do course exercise questions multiple users', async ({ page, setup }) => {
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
  await setup.createFullExercise(course);
  await page.goto(HOME);
  await page.locator('#login').fill(users[0].username);
  await page.locator('#password').fill(PASSWORD);
  await page.locator("button[type='submit']").first().click();
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.getByRole('link', { name: 'Exercise 001', exact: true }).click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[1]/tr/td/table/tbody/tr[2]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[2]/tr/td/table/tbody/tr[2]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[3]/tr/td/table/tbody/tr[3]/td[1]/input").click();
  await page.locator("[name='cmdOk']").click();
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
  await page.goto(HOME);
  await page.locator('#login').fill(users[1].username);
  await page.locator('#password').fill(PASSWORD);
  await page.locator("button[type='submit']").first().click();
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.getByRole('link', { name: 'Exercise 001', exact: true }).click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[1]/tr/td/table/tbody/tr[1]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[2]/tr/td/table/tbody/tr[2]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[3]/tr/td/table/tbody/tr[3]/td[1]/input").click();
  await page.locator("[name='cmdOk']").click();
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
  await page.goto(HOME);
  await page.locator('#login').fill(users[2].username);
  await page.locator('#password').fill(PASSWORD);
  await page.locator("button[type='submit']").first().click();
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.getByRole('link', { name: 'Exercise 001', exact: true }).click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[1]/tr/td/table/tbody/tr[1]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[2]/tr/td/table/tbody/tr[1]/td[1]/input").click();
  await page.locator("xpath=//*[@id='courseRightContent']//form/table/tbody[3]/tr/td/table/tbody/tr[2]/td[1]/input").click();
  await page.locator("[name='cmdOk']").click();
  await page.getByRole('link', { name: 'Logout', exact: true }).click();
  await page.goto(HOME);
  await page.locator('#login').fill(ADMIN);
  await page.locator('#password').fill(PASSWORD);
  await page.locator("button[type='submit']").first().click();
  await page.getByRole('link', { name: course.link, exact: true }).click();
  await page.locator('#CLQWZ').click();
  await page.locator("xpath=(//img[@alt='Statistics'])[2]").click();
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table[1]/tbody/tr[3]/td[1]/a")).toHaveText(`${base}1 ${base}1`);
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table[1]/tbody/tr[3]/td[2]")).toHaveText('-3');
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table[1]/tbody/tr[4]/td[1]/a")).toHaveText(`${base}2 ${base}2`);
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table[1]/tbody/tr[4]/td[2]")).toHaveText('0');
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table[1]/tbody/tr[5]/td[1]/a")).toHaveText(`${base}3 ${base}3`);
  await expect(page.locator("xpath=//*[@id='courseRightContent']/table[1]/tbody/tr[5]/td[2]")).toHaveText('6');
});
