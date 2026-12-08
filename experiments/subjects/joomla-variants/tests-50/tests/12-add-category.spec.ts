import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AddCategory
test.skip('add category', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('a:visible', { hasText: /^\s*Article Categories\s*$/ }).first().click();
  await admin.locator('.button-new').first().click();
  await admin.locator('#jform_title').fill('Test Category 001');
  await admin.locator('.button-save').first().click();
  await expect(admin.locator('#categoryList')).toContainText('Test Category 001');
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
