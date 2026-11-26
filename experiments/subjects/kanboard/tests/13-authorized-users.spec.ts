import { test, expect, login } from './support/kanboard';

// BEWT: tests.AuthorizedUsers
test('show authorized users', async ({ page }) => {
  await login(page);
  await page.locator('xpath=//*[@id="dashboard"]/div[2]/div[2]/div[2]/div[1]/div/a/strong/i').click();
  await page.locator('a:visible', { hasText: /^\s*Configure this project\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Permissions\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="main"]/section/div[2]/table/tbody/tr[2]/td[1]')).toHaveText('admin');
});
