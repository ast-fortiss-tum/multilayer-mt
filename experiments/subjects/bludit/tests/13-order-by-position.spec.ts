import { test, expect, login } from './support/bludit';

// BEWT: tests.OrderByPositionTest
test('order by position', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*General\s*$/ }).first().click();
  await page.locator('#nav-advanced-tab').click();
  await page.locator('[name="orderBy"]').selectOption({ label: 'Position' });
  await page.locator('xpath=//*[@id="jsform"]/div[1]/div/button').click();
  await expect(page.locator('[name="orderBy"] option:checked')).toHaveText('Position');
});
