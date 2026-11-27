import { test, expect, login } from './support/prestashop';

// BEWT: tests.EditManufacturer
test('edit manufacturer address', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminParentManufacturers').first().click();
  await page.locator('xpath=//*[@id="manufacturer_grid_table"]/tbody/tr/td[8]/div/div/a[2]').first().click();
  await page.locator('xpath=//*[@id="manufacturer_grid_table"]/tbody/tr/td[8]/div/div/div/a[1]').first().click();
  await page.locator('#manufacturer_name').fill('Smith Co');
  await page.locator('xpath=//*[@id="main-div"]/div/div[1]/div/div[2]/div/form/div/div[2]/button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful update');
});
