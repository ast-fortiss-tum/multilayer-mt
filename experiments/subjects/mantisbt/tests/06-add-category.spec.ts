import { test, expect, login } from './support/mantis';

// BEWT: base.AddCategoryTest
test('add category', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="project-add-category-form"]/fieldset/input[3]').fill('Category001');
  await page.locator('xpath=//*[@id="project-add-category-form"]/fieldset/input[4]').click();
  await expect(page.locator('xpath=//*[@id="categories"]/div/div[3]/div/div/table/tbody/tr[1]/td[1]')).toHaveText('Category001');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
