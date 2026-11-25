import { test, expect, login } from './support/mantis';

// BEWT: base.AddMultipleSubprojectsTest
test('add multiple subprojects', async ({ page }) => {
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
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="manage-project-update-subprojects-div"]/div/div[2]/form/button').click();
  await page.locator('#project-name').fill('testSubProject1');
  await page.locator('xpath=//*[@id="manage-project-create-form"]/div/div[3]/input').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]')).toContainText('testSubProject1');
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="manage-project-update-subprojects-div"]/div/div[2]/form/button').click();
  await page.locator('#project-name').fill('testSubProject2');
  await page.locator('xpath=//*[@id="manage-project-create-form"]/div/div[3]/input').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/div[2]')).toContainText('testSubProject2');
});
