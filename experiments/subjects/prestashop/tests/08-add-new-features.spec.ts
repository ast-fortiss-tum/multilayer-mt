import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddNewFeatures
test('add features', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminParentAttributesGroups').first().click();
  await page.locator('#subtab-AdminFeatures').first().click();
  await page.locator('#page-header-desc-feature-new_feature').click();
  await page.locator('#name_1').fill('Strong');
  await page.locator('#feature_form_submit_btn').click();
  await expect(page.locator('.alert-success').first()).toContainText('Successful creation');
});
