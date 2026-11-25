// Port of BEWT base.Installer: finish the MantisBT 2.25.4 installation wizard
// and set the administrator password. Usage: node install.mjs [baseUrl]
import { chromium } from '@playwright/test';

const base = process.argv[2] || 'http://localhost:8989';
const PW = 'e2eW3Bt3s71nGB3nchM4rK';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.setDefaultTimeout(30_000);
await page.goto(base + '/admin/install.php');
await page.locator('#hostname').fill('mysql');
await page.locator('#db_username').fill('mantisbt');
await page.locator('#db_password').fill('mantisbt');
await page.locator('#admin_username').fill('root');
await page.locator('#admin_password').fill(PW);
await page.locator('[name="go"]').click();
await page.getByRole('link', { name: 'Continue', exact: true }).click();
// LoginPage: username, then password (two steps in MantisBT 2)
await page.locator('[name="username"]').fill('administrator');
await page.locator('.btn').first().click();
await page.locator('[name="password"]').fill('root');
await page.locator('.btn').first().click();
await page.locator('#password-current').fill('root');
await page.locator('#password').fill(PW);
await page.locator('#password-confirm').fill(PW);
await page.locator('xpath=//*[@id="account-update-form"]/div/div[2]/div[2]/input').click();
await page.waitForLoadState('load');
await browser.close();
console.log('installed: ' + base + ' (administrator / ' + PW + ')');
