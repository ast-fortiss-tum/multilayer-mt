import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddNewState
test('add new state', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminInternational"]/a/span').click();
  await page.locator('xpath=//*[@id="subtab-AdminParentCountries"]/a').click();
  await page.locator('#subtab-AdminStates').first().click();
  await page.locator('#page-header-desc-state-new_state').click();
  await page.locator('[name="name"]').first().fill('Liguria3');
  await page.locator('[name="iso_code"]').first().fill('1121');
  await page.locator('#id_country').selectOption({ label: 'Italy' });
  await page.locator('#id_zone').selectOption({ label: 'Europe' });
  await page.locator('#state_form_submit_btn').click();
  await expect(page.locator('.alert-success').first()).toContainText('Successful creation');
});
