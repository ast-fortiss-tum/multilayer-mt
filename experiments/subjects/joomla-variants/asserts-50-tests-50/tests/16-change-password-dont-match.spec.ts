import { test, expect } from './support/joomla';

// BEWT: base.ChangePasswordDontMatch
test.skip('change password, passwords do not match', async ({ page }) => {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('#username').fill('tuser01');
  await page.locator('#password').fill('newpassword01');
  await page.locator('.btn-primary').first().click();
  await page.locator('xpath=//*[@id="content"]/div[3]/ul/li/a').click();
  await page.locator('#jform_password1').fill('asdasdasd22');
  await page.locator('#jform_password2').fill('zxczxczxc23');
  await page.locator('.btn-primary').first().click();
  await expect(page.locator('.alert-message').first()).toHaveText('The passwords you entered do not match. Please enter your desired password in the password field and confirm your entry by entering it in the confirm password field.');
});
