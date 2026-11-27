import { test, expect, login } from './support/prestashop';

// BEWT: tests.RegisterEmployee_NoEmail
test('register employee no email', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminAdvancedParameters').first().click();
  await page.locator('#subtab-AdminParentEmployees').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#employee_firstname').fill('John');
  await page.locator('#employee_lastname').fill('Smith');
  await page.locator('#employee_password').fill('abcd!@#$23');
  await page.locator('#save-button').click();
  await expect(page.locator('#employee_email')).toHaveJSProperty('validationMessage', 'Please fill out this field.');
});
