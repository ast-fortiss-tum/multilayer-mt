import { test, expect, login } from './support/bludit';

// BEWT: tests.DeletePostTest
test('delete post', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Content\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="pages"]/table/tbody/tr[3]/td[3]/a[3]').click();
  await page.locator('xpath=//*[@id="jsdeletePageModal"]/div/div/div[2]/button[2]').click();
  await expect(page.locator('#pages')).not.toContainText('Follow Bludit');
});
