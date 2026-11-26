import { test, expect, login } from './support/kanboard';

// BEWT: tests.EditProject
test('edit project', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Configure this project\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Edit project\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="main"]/section/div[2]/form/fieldset[1]/div/div/div[2]/textarea').fill('This is the new description');
  await page.locator('xpath=//*[@id="main"]/section/div[2]/form/div/div/button').click();
  await page.locator('a:visible', { hasText: /^\s*Summary\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/article/p')).toHaveText('This is the new description');
});
