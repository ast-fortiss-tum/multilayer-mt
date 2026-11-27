import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddNewProductWithTax10
test('add new product with tax10', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('xpath=//*[@id="subtab-AdminProducts"]/a').click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#tab_step2').click();
  await page.locator('xpath=//*[@id="step2"]/div/div/div/div/div[3]/div/div[1]/span').click();
  await page.locator('xpath=/html/body/span[4]/span/span[1]/input').fill('IT Reduced Rate (10%)');
  await page.locator('xpath=/html/body/span[4]/span/span[1]/input').press('Enter');
  await page.locator('#form_step2_price').clear();
  await page.locator('#form_step2_price').pressSequentially('10');
  await expect(page.locator('#final_retail_price_ti')).toHaveText('€11.00');
});
