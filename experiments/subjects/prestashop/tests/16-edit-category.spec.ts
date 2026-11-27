import { test, expect, login } from './support/prestashop';

// BEWT: tests.EditCategory
test('edit category', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="subtab-AdminCatalog"]/a').click();
  await page.locator('#subtab-AdminCategories').first().click();
  await page.locator('xpath=//*[@id="tr_2_10_3"]/td[7]/div/div/a[1]').click();
  await page.locator('#category_name_1').clear();
  await page.locator('#category_name_1').pressSequentially('Fall Collection');
  await page.locator('#save-button').click();
  await expect(page.locator('.alert-text').first()).toContainText('Successful update');
});
