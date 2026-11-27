import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyCurrency
test('add empty currency', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminInternational"]/a/span').click();
  await page.locator('#subtab-AdminParentLocalization').first().click();
  await page.locator('#subtab-AdminCurrencies').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#save-button').click();
  await expect(page.locator('xpath=//*[@id="currency_form"]/div/div[2]/div/div[3]/div/div[3]/div')).toHaveText('The field names is required at least in your default language.');
  await expect(page.locator('xpath=//*[@id="currency"]/div[1]/div/div[2]/div')).toHaveText('The "ISO code" field is required.');
});
