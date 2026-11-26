import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddNewPrivateProject
test('add new private project', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*New personal project\s*$/ }).first().click();
  await page.locator('#form-name').fill('Test private 2');
  await page.locator('xpath=//*[@id="project-creation-form"]/div[2]/div/button').click();
  await expect(page.locator('.title').first()).toHaveText('Test private 2');
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/ul/li[1]')).toHaveText('This project is open');
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/ul/li[3]')).toContainText('This project is personal');
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/ul/li[4]')).toHaveText('Public access disabled');
});
