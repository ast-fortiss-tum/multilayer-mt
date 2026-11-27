import { test, expect, login } from './support/prestashop';

// BEWT: tests.EditAddress
test('edit address', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminParentCustomer').first().click();
  await page.locator('#subtab-AdminAddresses').first().click();
  await page.locator('xpath=//*[@id="address_grid_table"]/tbody/tr[1]/td[9]/div/div/a[1]').click();
  await page.locator('#customer_address_first_name').fill('Bob');
  await page.locator('#save-button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Update successful');
});
