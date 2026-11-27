import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddNewAttribute
test('add attributes', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminParentAttributesGroups').first().click();
  await page.locator('#page-header-desc-attribute_group-new_attribute_group').click();
  await page.locator('#name_1').fill('Quantity');
  await page.locator('#public_name_1').fill('Qnt');
  await page.locator('#attribute_group_form_submit_btn').click();
  await expect(page.locator('.alert-success').first()).toContainText('Successful creation');
});
