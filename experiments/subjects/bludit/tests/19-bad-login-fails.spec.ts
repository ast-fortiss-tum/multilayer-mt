import { test, expect, openAdmin } from './support/bludit';

// BEWT: tests.BadLoginFailsTest
test('bad login fails', async ({ page }) => {
  await openAdmin(page);
  await page.locator('#jsusername').fill('admin');
  await page.locator('#jspassword').fill('wrongpassword');
  await page.locator('[name="save"]').click();
  await expect(page.locator('#alert')).toBeVisible();
  await expect(page.locator('#alert')).toHaveText('Username or password incorrect');
});
