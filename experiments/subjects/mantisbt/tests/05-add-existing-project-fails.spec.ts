import { test, expect, login } from './support/mantis';

// BEWT: base.AddExistingProjectFailsTest
test('add existing project fails', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]/div/div[1]/form/button').click();
  await page.locator('[name="name"]').fill('Project001');
  await page.locator('[name="status"]').selectOption({ label: 'release' });
  await page.locator('[name="view_state"]').selectOption({ label: 'public' });
  await page.locator('[name="description"]').fill('Description');
  await page.locator('xpath=//*[@id="manage-project-create-form"]/div/div[3]/input').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/p[2]')).toHaveText('A project with that name already exists. Please go back and enter a different name.');
});
