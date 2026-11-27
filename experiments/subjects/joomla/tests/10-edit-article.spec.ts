import { test, expect, login } from './support/joomla';

// BEWT: base.EditArticle
test('edit article', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Home\s*$/ }).first().click();
  await page.locator('xpath=/html/body/div/div/div/main/div[3]/div[1]/div[1]/div/div[2]/div/div/a/div').click();
  const body = page.frameLocator('#jform_articletext_ifr').locator('#tinymce');
  await body.click();
  await page.keyboard.press('Control+End');
  await body.pressSequentially('EDITED');
  await page.locator('xpath=//*[@id="adminForm"]/div/button[2]').click();
  await expect(page.locator('xpath=//*[@id="content"]/div[3]/div[1]/div[1]/div/p')).toHaveText('This is the body of the first article for testing the platformEDITED');
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
