import { test, expect, login } from './support/prestashop';

// BEWT: tests.EditEmployee
test('update employee', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminAdvancedParameters').first().click();
  await page.locator('#subtab-AdminParentEmployees').first().click();
  await page.locator('xpath=//*[@id="employee_grid_table"]/tbody/tr[2]/td[8]/div/div/a[1]').click();
  await page.locator('#employee_lastname').fill('Main Admin');
  await page.locator('#save-button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful update');
});
