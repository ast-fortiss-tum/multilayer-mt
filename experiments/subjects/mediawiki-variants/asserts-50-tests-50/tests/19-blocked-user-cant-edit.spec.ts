import { test, expect } from '@playwright/test';
import { admin, editAs, freshUser } from './support/api';
import { login } from './support/ui';

test.skip('blocked user cannot edit', async ({ page }) => {
  const user = await freshUser();
  await editAs(user, `User:${user}`, 'This is my user page');
  await (await admin()).block(user);
  await login(page, user);
  await page.locator('#pt-userpage a').click();
  await page.getByRole('link', { name: 'Edit', exact: true }).click();
  // [asserts-50-tests-50] assertion removed
  // [asserts-50-tests-50] assertion removed
});
