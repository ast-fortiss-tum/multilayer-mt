import { test, expect, login } from './support/mantis';

// BEWT: base.UpdateProjectStatusTest
test('update project status', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('#project-status').selectOption({ label: 'stable' });
  await page.locator('xpath=//*[@id="manage-proj-update-form"]/div/div[3]/input').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]/div/div[2]/table/tbody/tr/td[2]').first()).toHaveText('stable');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
