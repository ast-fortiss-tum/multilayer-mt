import { test, expect, login } from './support/mantis';

// BEWT: base.BadLoginTest
test('bad login', async ({ page }) => {
  await login(page);
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
  await page.locator('[name="username"]').fill('wrong');
  await page.locator('.btn').first().click();
  await page.locator('[name="password"]').fill('wrong');
  await page.locator('.btn').first().click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div/div/div/div/div[4]/p')).toContainText('Your account may be disabled or blocked or the username/password you entered is incorrect.');
});
