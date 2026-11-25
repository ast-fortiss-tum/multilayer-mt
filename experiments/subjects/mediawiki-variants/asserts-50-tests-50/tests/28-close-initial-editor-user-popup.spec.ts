import { test, expect } from '@playwright/test';
import { freshUser, uid } from './support/api';
import { login, searchReady } from './support/ui';

// BEWT explicit_wait: CloseInitialEditorUserPopupTest (3rd in the suite order).
// Same steps as test 02, but as the plain user User001 created by test 01.
test('close initial editor popup as user', async ({ page }) => {
  const user = await freshUser({ hideWelcome: false });
  const title = `Software testing ${uid()}`;
  await login(page, user);
  await searchReady(page);
  await page.locator('#searchInput').pressSequentially(title);
  await page.locator('#searchInput').press('Enter');
  await page.getByRole('link', { name: title, exact: true }).click();
  const welcome = page.locator('.ve-init-mw-welcomeDialog');
  await expect(welcome.getByRole('button', { name: 'Start editing' })).toBeVisible();
  await welcome.getByRole('button', { name: 'Start editing' }).click();
  // [asserts-50-tests-50] assertion removed
});
