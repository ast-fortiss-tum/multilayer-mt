import { test, expect, login } from './support/mantis';

// BEWT: base.UnlinkMultipleSubprojectsTest
test('unlink multiple subprojects', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="manage-project-update-subprojects-form"]/div/div[2]/div/fieldset/div/table/tbody/tr[1]/td[7]/div/a[2]').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('#manage-project-update-subprojects-form', { hasText: 'testSubProject1' })).toHaveCount(0);
  await page.locator('xpath=//*[@id="manage-project-update-subprojects-form"]/div/div[2]/div/fieldset/div/table/tbody/tr[1]/td[7]/div/a[2]').click();
  await page.locator('a:visible', { hasText: /^\s*Proceed\s*$/ }).first().click();
  await expect(page.locator('#manage-project-update-subprojects-form', { hasText: 'testSubProject2' })).toHaveCount(0);
});
