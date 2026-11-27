import { test, expect, login } from './support/bludit';

// BEWT: tests.AddSocialsTest
test('add socials', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Users\s*$/ }).first().click();
  await page.locator('xpath=/html/body/div[3]/div/div[2]/table/tbody/tr[1]/td[1]/a').click();
  await page.locator('#nav-social-tab').click();
  await page.locator('#jsfacebook').fill('https://www.facebook.com/some_fake_user_name_52432562135863');
  await page.locator('#jsinstagram').fill('https://instagram.com/some_fake_user_name_52432562135863');
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await page.locator('xpath=/html/body/div[3]/div/div[2]/table/tbody/tr[1]/td[1]/a').click();
  await page.locator('#nav-social-tab').click();
  await expect(page.locator('#jsfacebook')).toHaveValue('https://www.facebook.com/some_fake_user_name_52432562135863');
  await expect(page.locator('#jsinstagram')).toHaveValue('https://instagram.com/some_fake_user_name_52432562135863');
});
