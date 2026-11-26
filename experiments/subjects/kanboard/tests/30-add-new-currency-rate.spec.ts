import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddNewCurrencyRate
test('add new currency rate', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Settings\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Currency rates\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Add or change currency rate\s*$/ }).first().click();
  await page.locator('#form-rate').fill('1.2');
  await page.locator('xpath=//*[@id="modal-content"]/form/div/div/button').click();
  await expect(page.locator('xpath=//*[@id="config-section"]/div[2]/table/tbody/tr[2]/td[1]/strong')).toHaveText('USD');
  await expect(page.locator('xpath=//*[@id="config-section"]/div[2]/table/tbody/tr[2]/td[2]')).toHaveText('1.20');
});
