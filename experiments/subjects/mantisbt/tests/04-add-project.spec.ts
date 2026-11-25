import { test, expect, login } from './support/mantis';

// BEWT: base.AddProjectTest
test('add project', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]/div/div[1]/form/button').click();
  await page.locator('[name="name"]').fill('Project001');
  await page.locator('[name="status"]').selectOption({ label: 'release' });
  await page.locator('[name="view_state"]').selectOption({ label: 'public' });
  await page.locator('[name="description"]').fill('Description');
  await page.locator('xpath=//*[@id="manage-project-create-form"]/div/div[3]/input').click();
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]/div/div[2]/table/tbody/tr/td[1]/a').first()).toHaveText('Project001');
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]/div/div[2]/table/tbody/tr/td[2]').first()).toHaveText('release');
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]/div/div[2]/table/tbody/tr/td[4]').first()).toHaveText('public');
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]/div/div[2]/table/tbody/tr/td[5]').first()).toHaveText('Description');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
