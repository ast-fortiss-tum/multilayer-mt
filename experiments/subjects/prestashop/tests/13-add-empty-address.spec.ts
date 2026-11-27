import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyAddress
test('add empty address', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminParentCustomer').first().click();
  await page.locator('#subtab-AdminAddresses').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#save-button').click();
  await expect(page.locator('#customer_address_customer_email')).toHaveJSProperty('validationMessage', 'Please fill out this field.');
});
