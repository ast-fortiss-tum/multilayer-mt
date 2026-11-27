import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyState
test('add empty state', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminInternational"]/a/span').click();
  await page.locator('xpath=//*[@id="subtab-AdminParentCountries"]/a').click();
  await page.locator('#subtab-AdminStates').first().click();
  await page.locator('#page-header-desc-state-new_state').click();
  await page.locator('#state_form_submit_btn').click();
  await expect(page.locator('xpath=//*[@id="content"]/div[3]/div')).toHaveText('×\nThere are 2 errors.\nThe iso_code field is required.\nThe name field is required.', { useInnerText: true });
});
