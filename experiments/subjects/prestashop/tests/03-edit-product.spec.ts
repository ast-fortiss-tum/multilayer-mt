import { test, expect, login } from './support/prestashop';

// BEWT: tests.EditProduct
test('edit product', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('xpath=//*[@id="subtab-AdminProducts"]/a').click();
  await page.locator('xpath=//*[@id="product_catalog_list"]/div[2]/div/div/table/tbody/tr/td[11]/div/div/a').first().click();
  await page.locator('#form_step1_name_1').fill('Deep Blue Jacket');
  await page.locator('#submit').click();
  await page.locator('#product_form_save_go_to_catalog_btn').click();
  await expect(page.locator('xpath=//*[@id="product_catalog_list"]/div[2]/div/div/table/tbody/tr/td[4]/a').first()).toHaveText('Deep Blue Jacket');
});
