import { test, expect, login } from './support/prestashop';

// BEWT: tests.RemoveSupplier
test('remove supplier', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminParentManufacturers').first().click();
  await page.locator('#subtab-AdminSuppliers').first().click();
  await page.locator('xpath=//*[@id="supplier_grid_table"]/tbody/tr[1]/td[7]/div/div/a[2]').click();
  await page.locator('xpath=//*[@id="supplier_grid_table"]/tbody/tr[1]/td[7]/div/div/div/a[2]').click();
  await page.locator('xpath=//*[@id="supplier-grid-confirm-modal"]/div/div/div[3]/button[2]').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful deletion');
});
