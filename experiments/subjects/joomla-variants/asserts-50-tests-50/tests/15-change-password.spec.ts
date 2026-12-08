import { test, expect } from './support/joomla';

// BEWT: base.ChangePassword
test.skip('change password', async ({ page }) => {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('#username').fill('tuser01');
  await page.locator('#password').fill('tpassword');
  await page.locator('.btn-primary').first().click();
  await page.locator('xpath=//*[@id="content"]/div[3]/ul/li/a').click();
  await page.locator('#jform_password1').fill('newpassword01');
  await page.locator('#jform_password2').fill('newpassword01');
  await page.locator('.btn-primary').first().click();
  // [asserts-50-tests-50] assertion removed
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('.btn-primary').first().click();
});
