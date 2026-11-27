import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyProduct
test('add empty product', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('xpath=//*[@id="subtab-AdminProducts"]/a').click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#submit').click();
  await expect(page.locator('xpath=//*[@id="form_step1_name"]/div/div[1]/ul')).toHaveText('This value should not be blank.');
});
