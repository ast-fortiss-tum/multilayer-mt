import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddTag
test('add tag', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-ShopParameters').first().click();
  await page.locator('#subtab-AdminParentSearchConf').first().click();
  await page.locator('#subtab-AdminTags').first().click();
  await page.locator('#page-header-desc-tag-new_tag').click();
  await page.locator('#name').fill('Hat');
  await page.locator('#tag_form_submit_btn').click();
  await expect(page.locator('.alert-success').first()).toContainText('Successful creation');
});
