import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddNewTask
test('add new task', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Test 2\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="main"]/div[1]/div[1]/div/a').click();
  await page.locator('xpath=//*[@id="dropdown"]/ul/li[3]/a').click();
  await page.locator('#form-title').fill('task 3');
  await page.locator('xpath=//*[@id="modal-content"]/form/div/div[4]/div/div/button').click();
  await expect(page.locator('xpath=//*[@id="board"]/tbody/tr[2]/td[1]/div[1]/div/div[2]/div[3]/a')).toHaveText('task 3');
});
