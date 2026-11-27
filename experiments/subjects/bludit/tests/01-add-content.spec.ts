import { test, expect, login } from './support/bludit';

// BEWT: tests.AddContentTest
test('add content', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*New content\s*$/ }).first().click();
  await page.locator('#jstitle').fill('Test Content');
  await page.locator('#jsbuttonSave').click();
  await expect(page.locator('a:visible', { hasText: /^\s*Test Content\s*$/ }).first()).toHaveText('Test Content');
});
