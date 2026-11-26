import { test, expect, login } from './support/kanboard';

// BEWT: tests.AddRemoteUser
test('add remote user', async ({ page }) => {
  await login(page);
  await page.locator('xpath=/html/body/header/div[3]/div[2]/a/i').click();
  await page.locator('a:visible', { hasText: /^\s*Users management\s*$/ }).first().click();
  await page.locator('a:visible', { hasText: /^\s*New user\s*$/ }).first().click();
  await page.locator('#form-username').fill('TestRemote');
  await page.locator('#form-name').fill('remote1');
  await page.locator('#form-email').fill('remote@gmail.com');
  await page.locator('xpath=//*[@id="modal-content"]/form/div[1]/div[1]/fieldset[2]/label[1]/input').click();
  await page.locator('xpath=//*[@id="modal-content"]/form/div[2]/div/button').click();
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[1]/li[1]/strong')).toHaveText('TestRemote');
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[1]/li[2]/strong')).toHaveText('remote1');
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[1]/li[3]/strong')).toHaveText('remote@gmail.com');
  await expect(page.locator('xpath=//*[@id="user-section"]/div[2]/ul[2]/li[3]/strong')).toHaveText('Remote');
});
