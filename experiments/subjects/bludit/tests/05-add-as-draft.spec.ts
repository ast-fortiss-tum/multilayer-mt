import { test, expect, login } from './support/bludit';

// BEWT: tests.AddAsDraftTest
test('add as draft', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*New content\s*$/ }).first().click();
  await page.locator('#jstitle').fill('Draft Content');
  await page.locator('#jsbuttonSwitch').click();
  await page.locator('#jsbuttonSave').click();
  await expect(page.locator('xpath=//tr[1]/td[1]/div[1]/a').first()).not.toContainText('Draft Content');
  await page.locator('#draft-tab').click();
  await expect(page.locator('a:visible', { hasText: /^\s*Draft Content\s*$/ }).first()).toHaveText('Draft Content');
});
