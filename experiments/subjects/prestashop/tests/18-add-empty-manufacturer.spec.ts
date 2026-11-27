import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyManufacturer
test('add empty manufacturer', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminParentManufacturers').first().click();
  await page.locator('#page-header-desc-configuration-add_manufacturer').click();
  await page.locator('xpath=//*[@id="main-div"]/div/div[1]/div/div[2]/div/form/div/div[2]/button').click();
  await expect(page.locator('#manufacturer_name')).toHaveJSProperty('validationMessage', 'Please fill out this field.');
});
