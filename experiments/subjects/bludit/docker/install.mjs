// BEWT's tests.Installer for Bludit 3.13.1: language (English, the default), then the admin password.
import { chromium } from 'playwright';
const url = process.argv[2] ?? 'http://localhost:8380';
const browser = await chromium.launch();
const page = await browser.newPage({ locale: 'en-US' });
await page.goto(`${url}/install.php`);
await page.locator("xpath=//button[@type='submit']").click();
await page.locator('#jspassword').fill('e2eW3Bt3s71nGB3nchM4rK');
await page.locator("xpath=//button[@type='submit']").click();
await page.waitForLoadState('load');
await page.waitForTimeout(2000);
console.log('installed:', page.url());
await browser.close();
