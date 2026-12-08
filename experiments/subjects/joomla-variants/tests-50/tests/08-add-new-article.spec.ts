import { test, expect, login } from './support/joomla';

// BEWT: base.AddNewArticle
test.skip('add new article', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Create a Post\s*$/ }).first().click();
  await page.locator('#jform_title').fill('Test Article 01');
  const body = page.frameLocator('#jform_articletext_ifr').locator('#tinymce');
  await body.click();
  await page.keyboard.press('Control+End');
  await body.pressSequentially('This is the body of the first article for testing the platform');
  await page.locator('xpath=//*[@id="adminForm"]/div/button[2]').click();
  await expect(page.locator('xpath=//*[@id="content"]/div[3]/div[1]/div[1]/div/div/h2/a')).toHaveText('Test Article 01');
  await expect(page.locator('xpath=//*[@id="content"]/div[3]/div[1]/div[1]/div/p')).toHaveText('This is the body of the first article for testing the platform');
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
