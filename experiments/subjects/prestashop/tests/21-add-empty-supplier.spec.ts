import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptySupplier
test('add empty supplier', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminParentManufacturers').first().click();
  await page.locator('#subtab-AdminSuppliers').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('xpath=//*[@id="main-div"]/div/div/div/div[2]/div/form/div/div[2]/button').click();
  await expect(page.locator('#supplier_name')).toHaveJSProperty('validationMessage', 'Please fill out this field.');
});
