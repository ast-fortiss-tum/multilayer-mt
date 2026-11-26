import { test, expect, login } from './support/kanboard';

// BEWT: tests.SetReferenceCurrency
test('set reference currency', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Settings\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Currency rates\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Change reference currency\s*$/ }).first().click();
  await page.locator('#form-application_currency').selectOption({ label: 'EUR - Euro' });
  await page.locator('xpath=//*[@id="modal-content"]/form/div/div/button').click();
  await expect(page.locator('xpath=//*[@id="config-section"]/div[2]/div[2]')).toHaveText('Reference currency: EUR');
});
