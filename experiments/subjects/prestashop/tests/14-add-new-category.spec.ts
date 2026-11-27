import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddNewCategory
test('add category', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminCategories').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#category_name_1').clear();
  await page.locator('#category_name_1').pressSequentially('Winters Collection');
  await page.locator('#save-button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful creation');
});
