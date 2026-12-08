import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AssignCategory
test.skip('assign category', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('a:visible', { hasText: /^\s*Articles\s*$/ }).first().click();
  await admin.locator('a:visible', { hasText: /^\s*Your Template\s*$/ }).first().click();
  const category = admin.locator('xpath=/html/body/div[1]/div/section/div/div/main/form/div[2]/joomla-tab/joomla-tab-element[1]/div/div[2]/fieldset/div[2]/div[2]/joomla-field-fancy-select/div/div[2]/input');
  // Choices.js keeps its search input hidden until the picker is opened
  await admin.locator('xpath=/html/body/div[1]/div/section/div/div/main/form/div[2]/joomla-tab/joomla-tab-element[1]/div/div[2]/fieldset/div[2]/div[2]/joomla-field-fancy-select/div').click();
  await category.pressSequentially('Test Category 001');
  await category.press('Enter');
  await admin.locator('.button-save').first().click();
  await expect(admin.locator('xpath=//*[@id="articleList"]/tbody/tr[1]/th/div/div[2]/a')).toHaveText('Test Category 001');
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
