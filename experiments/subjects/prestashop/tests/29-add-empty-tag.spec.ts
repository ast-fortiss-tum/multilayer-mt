import { test, expect, login } from './support/prestashop';

// BEWT: tests.AddEmptyTag
test('add empty tag', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-ShopParameters').first().click();
  await page.locator('#subtab-AdminParentSearchConf').first().click();
  await page.locator('#subtab-AdminTags').first().click();
  await page.locator('#page-header-desc-tag-new_tag').click();
  await page.locator('#tag_form_submit_btn').click();
  await expect(page.locator('xpath=//*[@id="content"]/div[3]/div')).toHaveText('×\nThe name field is required.', { useInnerText: true });
});
