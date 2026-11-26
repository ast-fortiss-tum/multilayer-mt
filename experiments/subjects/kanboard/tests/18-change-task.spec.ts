import { test, expect, login } from './support/kanboard';

// BEWT: tests.ChangeTask
test('change task', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*Test 2\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*task 3\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*Close this task\s*$/ }).first().click();
  await page.locator('#modal-confirm-button').click();
  await expect(page.locator('xpath=//*[@id="task-summary"]/div/div/div[1]/ul/li[1]/span')).toHaveText('closed');
});
