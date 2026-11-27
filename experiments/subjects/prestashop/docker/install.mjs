// Port of BEWT tests.Installer + the README's post-installation steps +
// tests.StopOnboarding: finish the PrestaShop 1.7.8.5 installation wizard,
// remove install/ and rename admin/ to administrator/ in the container, then
// log in and stop the onboarding tutorial.
// Usage: node install.mjs [baseUrl] [container]
import { execFileSync } from 'child_process';
import { chromium } from '@playwright/test';

const base = process.argv[2] || 'http://localhost:8480';
const container = process.argv[3] || 'mlmt-prestashop-0-prestashop-1';
const PW = 'e2eW3Bt3s71nGB3nchM4rK';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, locale: 'it-IT' }); // BEWT's Installer runs Chrome with --lang=it: Italy, EUR, IT tax rules
page.setDefaultTimeout(30_000);
// The wizard embeds prestashop.com scripts and iframes that can stall page loads.
await page.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());

// tests.Installer
await page.goto(base + '/install/');
await page.locator('#langList').selectOption({ label: 'English (English)' });
await page.locator('#btNext').click();
await page.locator('#set_license').click();
await page.locator('#btNext').click();
await page.locator('#infosShop').fill('E2E Web Testing store');
await page.locator('#infosActivity_chosen').click();
await page.locator('xpath=//*[@id="infosActivity_chosen"]/div/div/input').fill('Computer');
await page.locator('xpath=//*[@id="infosActivity_chosen"]/div/div/input').press('Enter');
await page.locator('#infosFirstname').fill('Dario');
await page.locator('#infosName').fill('Olianas');
await page.locator('#infosEmail').fill('admin@prestashop.com');
await page.locator('#infosPassword').fill(PW);
await page.locator('#infosPasswordRepeat').fill(PW);
await page.locator('#btNext').click();
await page.locator('#dbServer').fill('some-mysql');
await page.locator('#dbPassword').fill('admin');
await page.locator('#btTestDB').click();
await page.locator('#btCreateDB').click({ timeout: 120_000 });
await page.locator('#btNext').click({ timeout: 120_000 });
await page
  .locator('xpath=//*[@id="install_process_success"]/div/h2')
  .filter({ hasText: 'Your installation is finished!' })
  .waitFor({ timeout: 600_000 });

// README post-installation steps
execFileSync('docker', ['exec', container, 'sh', '-c', 'cd /var/www/html && rm -rf install && mv admin administrator']);

// tests.StopOnboarding (BaseTest opens /administrator/, PrestaLogin)
await page.goto(base + '/administrator/');
await page.locator('[name="email"]').first().fill('admin@prestashop.com');
await page.locator('[name="passwd"]').first().fill(PW);
await page.locator('[name="submitLogin"]').first().click();
await page.locator('xpath=/html/body/div[1]/div/div/div[3]/button[2]').click();
await page.locator('a:visible', { hasText: /^\s*Skip this tutorial\s*$/ }).first().click();
await page.locator('a:visible', { hasText: /^\s*Stop the OnBoarding\s*$/ }).first().click();
await page.waitForLoadState('load');
await browser.close();
console.log('installed: ' + base + '/administrator/ (admin@prestashop.com / ' + PW + ')');
