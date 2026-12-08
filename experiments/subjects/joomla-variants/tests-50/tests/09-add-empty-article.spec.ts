import { test, expect, login } from './support/joomla';

// BEWT: base.AddEmptyArticle
test.skip('add empty article', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Create a Post\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="adminForm"]/div/button[2]').click();
  await expect(page.locator('xpath=//*[@id="jform_title-lbl"]/span[2]')).toHaveText('Please fill in this field');
});
