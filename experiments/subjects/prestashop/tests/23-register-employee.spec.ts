import { test, expect, login } from './support/prestashop';

// BEWT: tests.RegisterEmployee
test('register employee', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminAdvancedParameters').first().click();
  await page.locator('#subtab-AdminParentEmployees').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#employee_firstname').fill('John');
  await page.locator('#employee_lastname').fill('Smith');
  await page.locator('#employee_email').fill('smith@gmail.com');
  await page.locator('#employee_password').fill('abcd!@#$23');
  await page.locator('#save-button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful creation');
});
