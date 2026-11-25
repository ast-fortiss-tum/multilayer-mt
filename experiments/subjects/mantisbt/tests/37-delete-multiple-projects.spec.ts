import { test, expect, login } from './support/mantis';

// BEWT: base.DeleteMultipleProjectsTest
test('delete multiple projects', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="project-delete-form"]/fieldset/input[3]').click();
  await page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/form/input[4]').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]')).not.toContainText('Project001');
  await page.locator('a:visible', { hasText: /^\s*testSubProject1\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="project-delete-form"]/fieldset/input[3]').click();
  await page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/form/input[4]').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]')).not.toContainText('testSubProject1');
  await page.locator('a:visible', { hasText: /^\s*testSubProject2\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="project-delete-form"]/fieldset/input[3]').click();
  await page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/form/input[4]').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]')).not.toContainText('testSubProject2');
});
