/**
 * Test state, instances and login for the Joomla port.
 *
 * The BEWT suite is order-dependent: AddUser creates "Test User" (tuser01),
 * which LoginAsNewUser, ChangePassword and DeleteUser use; AddNewArticle,
 * AddCategory, AddGroup, AddField create what later tests edit, assign and
 * delete, often by table position (second user, tenth group, first field).
 * As in the MantisBT, Kanboard and Bludit ports:
 *
 * - every test starts from the database state that BEWT's suite order gives
 *   it: `support/snapshots/NN.sql` is the Joomla database just before test NN,
 *   recorded once by running the suite in order (`JOOMLA_RECORD=1`, see the
 *   README);
 * - every parallel worker has its own Joomla container (BEWT's image, Apache +
 *   MySQL in one container; `docker/setup.sh`, port 8580 + slot), so restores
 *   never interfere.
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

export const ADMIN = 'administrator';
/** BaseTest.rootPassword */
export const PASSWORD = 'dodicicaratteri';

// Next to this file: MultilayerMT copies only the test directory into its sandboxes.
const SNAPSHOTS = path.join(__dirname, 'snapshots');
// Credentials of the image's own database (configuration.php)
const DB = ['-uadmin', '-pqMPx69UcBN2Z', 'joomla_db'];

export function slot(): number {
  return Number(process.env.MLMT_SLOT ?? process.env.TEST_PARALLEL_INDEX ?? 0);
}

function db(args: string[], input?: Buffer): Buffer {
  return execFileSync('docker', ['exec', '-i', `mlmt-joomla-${slot()}`, ...args], { input, maxBuffer: 64 << 20, stdio: ['pipe', 'pipe', 'ignore'] });
}

/** Restore the database of this slot to snapshot `nn` (or record it, with JOOMLA_RECORD=1). */
function prepareState(nn: string): void {
  const file = path.join(SNAPSHOTS, `${nn}.sql`);
  const restore = () => db(['mysql', ...DB], fs.readFileSync(file));
  if (process.env.JOOMLA_RECORD) {
    // Recording: the suite runs in order on one instance; test 01 starts from
    // the fresh image (snapshot 01), every later test from whatever the
    // previous tests left.
    if (nn === '01') restore();
    else fs.writeFileSync(file, db(['mysqldump', '--skip-comments', '--skip-dump-date', ...DB]));
    return;
  }
  restore();
}

export const test = base.extend<{ state: void }>({
  baseURL: async ({}, use) => {
    await use(process.env.JOOMLA_URL ?? `http://localhost:${8580 + slot()}`);
  },
  state: [
    async ({}, use, testInfo) => {
      prepareState(path.basename(testInfo.file).slice(0, 2));
      await use();
    },
    { auto: true },
  ],
});

/** BaseTest.setUp (open the site) + BaseTest.loginAsAdmin (front-end "Author Login"). */
export async function login(page: Page): Promise<void> {
  await page.goto('/');
  await page.locator('a:visible', { hasText: /^\s*Author Login\s*$/ }).first().click();
  await page.locator('#username').fill(ADMIN);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('.btn-primary').first().click();
}
