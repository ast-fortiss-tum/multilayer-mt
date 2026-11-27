import { test, expect, openAdmin } from './support/bludit';

// BEWT: tests.EmptyLoginFailsTest
test('empty login fails', async ({ page }) => {
  await openAdmin(page);
  await page.locator('#jsusername').fill('');
  await page.locator('#jspassword').fill('');
  await page.locator('[name="save"]').click();
  await expect(page.locator('#alert')).toBeVisible();
  await expect(page.locator('#alert')).toHaveText('Username or password incorrect');
});
