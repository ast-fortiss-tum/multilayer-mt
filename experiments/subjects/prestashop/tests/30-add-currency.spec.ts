import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddCurrency
test('add currency', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminInternational"]/a/span').click();
  await page.locator('#subtab-AdminParentLocalization').first().click();
  await page.locator('#subtab-AdminCurrencies').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('xpath=//*[@id="currency_form"]/div/div[2]/div/div[2]/div').click();
  await page.locator('#currency_names_1').fill('Something');
  await page.locator('#currency_iso_code').fill('STH');
  await page.locator('#currency_exchange_rate').fill('10');
  await page.locator('#save-button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful creation');
});
