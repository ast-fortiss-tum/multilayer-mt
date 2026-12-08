import { test, expect, login, PASSWORD } from './support/joomla';

// BEWT: base.AddMenuItem
test.skip('add menu item', async ({ page }) => {
  await login(page);
  const [admin] = await Promise.all([page.waitForEvent('popup'), page.locator('a:visible', { hasText: /^\s*Site Administrator\s*$/ }).first().click()]);
  await admin.locator('#mod-login-username').fill('administrator');
  await admin.locator('#mod-login-password').fill(PASSWORD);
  await admin.locator('#btn-login-submit').click();
  await admin.locator('a:visible', { hasText: /^\s*Menus\s*$/ }).first().click();
  await admin.locator('a:visible', { hasText: /^\s*All Menu Items\s*$/ }).first().click();
  await admin.locator('.button-new').first().click();
  await admin.locator('#jform_title').fill('Test menu item');
  await admin.locator('#jform_menutype').selectOption({ label: 'Main Menu' });
  await admin.locator('xpath=//*[@id="details"]/div/div[1]/div[1]/div[2]/span/button').click();
  const types = admin.frameLocator('.iframe');
  const articles = types.locator('xpath=//*[@id="collapse0-heading"]/button');
  const archived = types.locator('xpath=//*[@id="collapse0"]/div/div/a[1]/div');
  // The modal's collapse script may not be ready when the heading is first clickable
  await expect(async () => {
    if (!(await archived.isVisible())) await articles.click();
    await expect(archived).toBeVisible({ timeout: 2_000 });
  }).toPass();
  await archived.click();
  await admin.locator('.button-save').first().click();
  await expect(admin.locator('.alert-message').first()).toHaveText('Menu item saved.');
  await expect(admin.locator('#menuitemList')).toContainText('Test menu item');
  await admin.locator('xpath=//*[@id="header"]/div[2]/div[2]/div[2]/div/button/div[2]').click();
  await admin.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await admin.close();
  await page.locator('a:visible', { hasText: /^\s*Log out\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
