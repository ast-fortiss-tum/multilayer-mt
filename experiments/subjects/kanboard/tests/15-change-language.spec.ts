import { test, expect, login } from './support/kanboard';

// BEWT: tests.ChangeLanguage
test('change language', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Settings\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Application settings\s*$/ }).first().click();
  await page.locator('#form-application_language').selectOption({ label: 'Italiano' });
  await page.locator('xpath=//*[@id="config-section"]/div[2]/form/div/button').click();
  await expect(page.locator('#form-application_language option:checked')).toHaveText('Italiano');
  await expect(page.locator('xpath=//*[@id="config-section"]/div[2]/form/fieldset[1]/label[2]')).toHaveText('Lingua');
  await page.locator('#form-application_language').selectOption({ label: 'English (US)' });
  await page.locator('xpath=//*[@id="config-section"]/div[2]/form/div/button').click();
  await expect(page.locator('#form-application_language option:checked')).toHaveText('English (US)');
  await expect(page.locator('xpath=//*[@id="config-section"]/div[2]/form/fieldset[1]/label[2]')).toHaveText('Language');
});
