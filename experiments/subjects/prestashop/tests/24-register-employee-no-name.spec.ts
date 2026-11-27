import { test, expect, login } from './support/prestashop';

// BEWT: tests.RegisterEmployee_NoName
test('register employee no name', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminAdvancedParameters').first().click();
  await page.locator('#subtab-AdminParentEmployees').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#employee_email').fill('fake@gmail.com');
  await page.locator('#employee_password').fill('abcd!@#$23');
  await page.locator('#save-button').click();
  await expect(page.locator('#employee_firstname')).toHaveJSProperty('validationMessage', 'Please fill out this field.');
});
