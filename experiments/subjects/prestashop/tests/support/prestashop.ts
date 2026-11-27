/**
 * Test state, instances and login for the PrestaShop port.
 *
 * The BEWT suite is order-dependent: AddNewProduct creates "Blue Jacket3",
 * which EditProduct renames as the first product of the catalog and
 * OutOfStockValidity orders; AddNewAddress, AddNewSupplier and
 * RegisterEmployee create the rows that EditAddress, RemoveSupplier and
 * EditEmployee pick by table position. As in the MantisBT port:
 *
 * - every test starts from the database state that BEWT's suite order gives
 *   it: `support/snapshots/NN.sql` is the database just before test NN,
 *   recorded once by running the suite in order (`PRESTASHOP_RECORD=1`, see
 *   the README);
 * - every parallel worker has its own PrestaShop instance (app + MySQL,
 *   `docker/setup.sh`, port 8480 + slot), so restores never interfere.
 *   PrestaShop stores its domain (with the port) in `ps_shop_url` and
 *   `PS_SHOP_DOMAIN(_SSL)`, so a restore rewrites it to the slot's port.
 *
 * The slot is `MLMT_SLOT` (set by MultilayerMT for each mutant run) or
 * Playwright's `TEST_PARALLEL_INDEX`. Restores go through `docker exec`,
 * outside the browser, so they are neither recorded nor mutated.
 */
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { test as base, expect, Page } from '@playwright/test';

export { expect };

export const ADMIN_MAIL = 'admin@prestashop.com';
export const PASSWORD = 'e2eW3Bt3s71nGB3nchM4rK';

// Next to this file: MultilayerMT copies only the test directory into its sandboxes.
const SNAPSHOTS = path.join(__dirname, 'snapshots');

export function slot(): number {
  return Number(process.env.MLMT_SLOT ?? process.env.TEST_PARALLEL_INDEX ?? 0);
}
const port = () => 8480 + slot();

function mysql(args: string[], input?: Buffer): Buffer {
  const container = `mlmt-prestashop-${slot()}-some-mysql-1`;
  return execFileSync('docker', ['exec', '-i', container, ...args, '-uroot', '-padmin'], {
    input,
    maxBuffer: 64 << 20,
    stdio: ['pipe', 'pipe', 'ignore'], // mysql warns about the password on the command line
  });
}

/** Restore the database of this slot to snapshot `nn` (or record it, with PRESTASHOP_RECORD=1). */
function prepareState(nn: string): void {
  const file = path.join(SNAPSHOTS, `${nn}.sql`);
  const domain = `localhost:${port()}`;
  const restore = () => {
    mysql(['mysql'], fs.readFileSync(file)); // the dump re-creates database `prestashop`
    mysql(['mysql', 'prestashop', '-e',
      `UPDATE ps_shop_url SET domain='${domain}', domain_ssl='${domain}';` +
        `UPDATE ps_configuration SET value='${domain}' WHERE name IN ('PS_SHOP_DOMAIN', 'PS_SHOP_DOMAIN_SSL');`]);
  };
  if (process.env.PRESTASHOP_RECORD) {
    // Recording: the suite runs in order on one instance; test 01 starts from
    // the fresh installation (snapshot 01, see the README), every later test
    // from whatever the previous tests left.
    if (nn === '01') restore();
    else fs.writeFileSync(file, mysql(['mysqldump', '--skip-comments', '--skip-dump-date', '--databases', 'prestashop']));
    return;
  }
  restore();
}

export const test = base.extend<{ state: void }>({
  baseURL: async ({}, use) => {
    await use(process.env.PRESTASHOP_URL ?? `http://localhost:${port()}`);
  },
  state: [
    async ({}, use, testInfo) => {
      prepareState(path.basename(testInfo.file).slice(0, 2));
      await use();
    },
    { auto: true },
  ],
});

/** BaseTest.setUp (open the back office) + PrestaLogin.loginToPresta. */
export async function login(page: Page): Promise<void> {
  await page.goto('/administrator/');
  await page.locator('[name="email"]').first().fill(ADMIN_MAIL);
  await page.locator('[name="passwd"]').first().fill(PASSWORD);
  await page.locator('[name="submitLogin"]').first().click();
}
