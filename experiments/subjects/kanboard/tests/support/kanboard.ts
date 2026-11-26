/**
 * Test state, instances and login for the Kanboard port.
 *
 * The BEWT suite is order-dependent: AddNewProject creates "Test 2",
 * AddNewTask creates "task 3", and later tests open "the first project", the
 * first search result or the first user. As in the MantisBT port:
 *
 * - every test starts from the database state that BEWT's suite order gives
 *   it: `support/snapshots/NN.sqlite` is Kanboard's SQLite database just
 *   before test NN, recorded once by running the suite in order
 *   (`KANBOARD_RECORD=1`, see the README);
 * - every parallel worker has its own Kanboard container (`docker/setup.sh`,
 *   port 8280 + slot), so restores never interfere.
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

export const ADMIN = 'admin';
export const PASSWORD = 'admin';

// Next to this file: MultilayerMT copies only the test directory into its sandboxes.
const SNAPSHOTS = path.join(__dirname, 'snapshots');
const DB = '/var/www/app/data/db.sqlite';

export function slot(): number {
  return Number(process.env.MLMT_SLOT ?? process.env.TEST_PARALLEL_INDEX ?? 0);
}

function sh(script: string, input?: Buffer): Buffer {
  return execFileSync('docker', ['exec', '-i', `mlmt-kanboard-${slot()}`, 'sh', '-c', script], { input, maxBuffer: 64 << 20 });
}

/** Restore the database of this slot to snapshot `nn` (or record it, with KANBOARD_RECORD=1). */
function prepareState(nn: string): void {
  const file = path.join(SNAPSHOTS, `${nn}.sqlite`);
  // `cat >` keeps the file's owner and mode (the web server's)
  const restore = () => sh(`rm -f ${DB}-journal ${DB}-wal ${DB}-shm; cat > ${DB}`, fs.readFileSync(file));
  if (process.env.KANBOARD_RECORD) {
    // Recording: the suite runs in order on one instance; test 01 starts from
    // the fresh installation (snapshot 01), every later test from whatever
    // the previous tests left.
    if (nn === '01') restore();
    else fs.writeFileSync(file, sh(`cat ${DB}`));
    return;
  }
  restore();
}

export const test = base.extend<{ state: void }>({
  baseURL: async ({}, use) => {
    await use(process.env.KANBOARD_URL ?? `http://localhost:${8280 + slot()}`);
  },
  state: [
    async ({}, use, testInfo) => {
      prepareState(path.basename(testInfo.file).slice(0, 2));
      await use();
    },
    { auto: true },
  ],
});

/** BaseTest.setUp (open the application) + LoginPage.loginToKanboard. */
export async function login(page: Page): Promise<void> {
  await page.goto('/');
  await page.locator('#form-username').fill(ADMIN);
  await page.locator('#form-password').fill(PASSWORD);
  await page.locator('xpath=/html/body/div/form/div[1]/button').click();
}
