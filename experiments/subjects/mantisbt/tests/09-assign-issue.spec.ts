import { test, expect, login } from './support/mantis';

// BEWT: base.AssignIssueTest
test('assign issue', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*View Issues\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="buglist"]/tbody/tr/td[1]/div/label/span').first().click();
  await page.locator('[name="action"]').selectOption({ label: 'Assign' });
  await page.locator('xpath=//*[@id="bug_action"]/div/div[2]/div[2]/div[2]/div[1]/input').click();
  await page.locator('xpath=//*[@id="action-group-div"]/form/div/div[2]/div[2]/input').click();
  await expect(page.locator('xpath=//*[@id="buglist"]/tbody/tr/td[9]/div').first()).toHaveText('assigned (administrator)');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
