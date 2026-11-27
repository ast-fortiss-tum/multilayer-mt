import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyAttribute
test('add empty attributes', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminParentAttributesGroups').first().click();
  await page.locator('#page-header-desc-attribute_group-new_attribute_group').click();
  await page.locator('#attribute_group_form_submit_btn').click();
  await expect(page.locator('.alert-danger').first()).toHaveText('×\nThere are 2 errors.\nThe field name is required at least in English (English).\nThe field public_name is required at least in English (English).', { useInnerText: true });
});
