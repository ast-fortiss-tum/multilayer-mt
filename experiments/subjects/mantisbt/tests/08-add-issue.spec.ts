import { test, expect, login } from './support/mantis';

// BEWT: base.AddIssueTest
test('add issue', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Report Issue\s*$/ }).first().click();
  await page.locator('#category_id').selectOption({ label: 'Category001' });
  await page.locator('#reproducibility').selectOption({ label: 'random' });
  await page.locator('#severity').selectOption({ label: 'crash' });
  await page.locator('#priority').selectOption({ label: 'immediate' });
  await page.locator('#summary').fill('Summary001');
  await page.locator('#description').fill('description001');
  await page.locator('xpath=//*[@id="report_bug_form"]/div/div[2]/div[2]/input').click();
  await page.locator('a:visible', { hasText: /^\s*View Issues\s*$/ }).first().click();
  await expect(page.locator('xpath=//*[@id="buglist"]/tbody/tr/td[7]/div').first()).toHaveText('Category001');
  await expect(page.locator('xpath=//*[@id="buglist"]/tbody/tr/td[8]/span').first()).toHaveText('crash');
  await expect(page.locator('xpath=//*[@id="buglist"]/tbody/tr/td[11]/a').first()).toHaveText('Summary001');
  await page.locator('.user-info').click();
  await page.locator('xpath=//*[@id="navbar-container"]/div[2]/ul/li[3]/ul/li[4]/a').click();
});
