import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddEmptyProject
test('add empty project', async ({ page }) => {
  await login(page);
  await page.locator('a:visible', { hasText: /^\s*New project\s*$/ }).first().click();
  await page.locator('xpath=//*[@id="project-creation-form"]/div[2]/div/button').click();
  await expect(page.locator('.form-errors').first()).toHaveText('The project name is required');
});
