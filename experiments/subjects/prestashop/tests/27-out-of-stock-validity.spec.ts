import { test, expect, login } from './support/prestashop';

// BEWT: tests.OutOfStockValidity
test('outofstock', async ({ page }) => {
  await login(page);
  await page.locator('#subtab-AdminParentOrders').first().click();
  await page.locator('#subtab-AdminOrders').first().click();
  await page.locator('#page-header-desc-configuration-add').click();
  await page.locator('#customer-search-input').fill('John');
  await page.locator('xpath=//*[@id="customer-search-block"]/div/div[4]/div/div/div/div/div[3]/button[1]').click();
  await page.locator('#product-search').fill('Blue');
  await page.locator('#quantity-input').fill('4');
  await page.locator('#add-product-to-cart-btn').click();
  await expect(page.locator('#js-cart-error-block')).toContainText('There are not enough products in stock.');
});
