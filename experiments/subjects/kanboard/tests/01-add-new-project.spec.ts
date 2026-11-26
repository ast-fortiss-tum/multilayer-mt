import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddNewProject
test('add new project', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*New project\s*$/ }).first().click();
  await page.locator('#form-name').fill('Test 2');
  await page.locator('xpath=//*[@id="project-creation-form"]/div[2]/div/button').click();
  await expect(page.locator('.title').first()).toHaveText('Test 2');
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/ul/li[1]')).toHaveText('This project is open');
});
