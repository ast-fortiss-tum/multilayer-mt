import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyCategory
test('add empty category', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminCategories').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#save-button').click();
  await expect(page.locator('xpath=//*[@id="main-div"]/div/div/div/div[2]/div/form/div/div[1]/div/div[1]/div/div[2]/div[2]/div')).toHaveText('The field name is required at least in your default language.');
});
