import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddNewAddress
test('add address', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminParentCustomer').first().click();
  await page.locator('#subtab-AdminAddresses').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#customer_address_customer_email').fill('anonymous@psgdpr.com');
  await page.locator('#customer_address_alias').fill('Test');
  await page.locator('#customer_address_first_name').fill('John');
  await page.locator('#customer_address_last_name').fill('DOE');
  await page.locator('#customer_address_address1').fill('Via Torino');
  await page.locator('#customer_address_postcode').fill('12345');
  await page.locator('#customer_address_phone').fill('123456789');
  await page.locator('#customer_address_phone_mobile').fill('987654321');
  await page.locator('#customer_address_city').fill('Bologna');
  await page.locator('#save-button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful creation');
});
