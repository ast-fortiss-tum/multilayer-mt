import { test, expect, login } from './support/kanboard';

// BEWT: tests.SearchInProject
test('search in project', async ({ page }) => {
  await login(page);
  await page.locator('#form-search').fill('status:open');
  await page.locator('#form-search').press('Enter');
  await expect(page.locator('xpath=/html/body/section/div[3]/div[2]/div[1]/span/a')).toHaveText('task 3');
});
