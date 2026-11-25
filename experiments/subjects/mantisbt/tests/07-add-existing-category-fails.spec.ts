import { test, expect, login } from './support/mantis';

// BEWT: base.AddExistingCategoryFailsTest
test('add existing category fails', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="project-add-category-form"]/fieldset/input[3]').fill('Category001');
  await page.locator('xpath=//*[@id="project-add-category-form"]/fieldset/input[4]').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/p[2]')).toHaveText('A category with that name already exists.');
});
