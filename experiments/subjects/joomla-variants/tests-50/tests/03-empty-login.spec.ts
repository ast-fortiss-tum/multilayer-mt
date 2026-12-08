import { test, expect } from './support/joomla';

// BEWT: base.EmptyLogin
test.skip('empty login', async ({ page }) => {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
  await expect(page.locator('xpath=//*[@id="username-lbl"]/span[2]')).toHaveText('Please fill in this field');
});
