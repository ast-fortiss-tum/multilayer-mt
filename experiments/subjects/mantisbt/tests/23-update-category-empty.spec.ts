import { test, expect, login } from './support/mantis';

// BEWT: base.UpdateCategoryEmptyTest
test('update category empty', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Manage\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Manage Projects\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Project001\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="categories"]/div/div[3]/div/div/table/tbody/tr[1]/td[3]/div/div[1]/form/button').click();
  await page.locator('#proj-category-name').fill('');
  await page.locator('xpath=//*[@id="manage-proj-category-update-form"]/div/div[3]/input').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div/div[2]/p[2]')).toHaveText('A necessary field "name" was empty. Please recheck your inputs.');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
