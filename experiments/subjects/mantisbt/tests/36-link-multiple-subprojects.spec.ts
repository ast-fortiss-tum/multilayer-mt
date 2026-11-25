import { test, expect, login } from './support/mantis';

// BEWT: base.LinkMultipleSubprojectsTest
test('link multiple subprojects', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('[name="subproject_id"]').selectOption({ label: 'testSubProject1' });
  await page.locator('xpath=//*[@id="manage-project-subproject-add-form"]/div/div/fieldset/input[3]').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('#manage-project-update-subprojects-form')).toContainText('testSubProject1');
  await page.locator('[name="subproject_id"]').selectOption({ label: 'testSubProject2' });
  await page.locator('xpath=//*[@id="manage-project-subproject-add-form"]/div/div/fieldset/input[3]').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('#manage-project-update-subprojects-form')).toContainText('testSubProject2');
});
