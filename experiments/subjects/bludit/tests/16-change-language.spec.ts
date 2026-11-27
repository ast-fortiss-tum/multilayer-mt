import { test, expect, login } from './support/bludit';

// BEWT: tests.ChangeLanguageTest
test('change language', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*General\s*$/ }).first().click();
  await page.locator('#nav-language-tab').click();
  await page.locator('[name="language"]').selectOption({ label: 'Italiano (Italia)' });
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await expect(page.locator('[name="language"] option:checked')).toHaveText('Italiano (Italia)');
  await page.locator('[name="language"]').selectOption({ label: 'English' });
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await expect(page.locator('[name="language"] option:checked')).toHaveText('English');
});
