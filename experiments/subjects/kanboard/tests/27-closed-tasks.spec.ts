import { test, expect, login } from './support/kanboard';

// BEWT: tests.ClosedTasks
test('search closed task', async ({ page }) => {
  await login(page);
  await page.locator('#form-search').fill('status:closed');
  await page.locator('#form-search').press('Enter');
  await expect(page.locator('xpath=/html/body/section/div[3]/div[2]/div[1]/span/a')).toHaveText('task 3');
});
