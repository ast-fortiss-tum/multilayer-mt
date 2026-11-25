import { test, expect, login } from './support/mantis';

// BEWT: base.UpdateIssueStatusAcknowledgedTest
test('update issue status acknowledged', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*View Issues\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="buglist"]/tbody/tr/td[2]/a/i').first().click();
  await page.locator('#status').selectOption({ label: 'acknowledged' });
  await page.locator('xpath=//*[@id="update_bug_form"]/div/div[3]/input').click();
  await expect(page.locator('xpath=//*[@id="main-container"]/div[2]/div[2]/div/div[1]/div/div[2]/div[2]/div/table/tbody/tr[7]/td[1]')).toHaveText('acknowledged');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
