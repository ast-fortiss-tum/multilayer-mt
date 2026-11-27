/**
 * Test state, instances and login for the Bludit port.
 *
 * The BEWT suite is order-dependent: AddContentTest creates "Test Content",
 * AddUserTest creates usertest, AddCategoryTest creates Category001, and later
 * tests edit "the first/third content" or "the second user". As in the
 * MantisBT and Kanboard ports:
 *
 * - every test starts from the state that BEWT's suite order gives it:
 *   `support/snapshots/NN.tar` is Bludit's `bl-content` directory (flat-file
 *   databases and pages) just before test NN, recorded once by running the
 *   suite in order (`BLUDIT_RECORD=1`, see the README);
 * - every parallel worker has its own Bludit container (`docker/setup.sh`,
 *   port 8380 + slot), so restores never interfere. Bludit stores its own URL
 *   in `databases/site.php`, so a restore rewrites it to the slot's port.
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
export const PASSWORD = 'e2eW3Bt3s71nGB3nchM4rK';

// Next to this file: MultilayerMT copies only the test directory into its sandboxes.
const SNAPSHOTS = path.join(__dirname, 'snapshots');
const ROOT = '/usr/share/nginx/html';

export function slot(): number {
  return Number(process.env.MLMT_SLOT ?? process.env.TEST_PARALLEL_INDEX ?? 0);
}
const port = () => 8380 + slot();

function sh(script: string, input?: Buffer): Buffer {
  return execFileSync('docker', ['exec', '-i', `mlmt-bludit-${slot()}`, 'sh', '-c', script], { input, maxBuffer: 64 << 20 });
}

/** Restore bl-content of this slot to snapshot `nn` (or record it, with BLUDIT_RECORD=1). */
function prepareState(nn: string): void {
  const file = path.join(SNAPSHOTS, `${nn}.tar`);
  const restore = () =>
    sh(
      `cd ${ROOT} && rm -rf bl-content && tar xf - && chown -R nginx:nginx bl-content && ` +
        `sed -i 's/localhost:83[0-9][0-9]/localhost:${port()}/g' bl-content/databases/site.php`,
      fs.readFileSync(file),
    );
  if (process.env.BLUDIT_RECORD) {
    // Recording: the suite runs in order on one instance; test 01 starts from
    // the fresh installation (snapshot 01), every later test from whatever
    // the previous tests left.
    if (nn === '01') restore();
    else fs.writeFileSync(file, sh(`cd ${ROOT} && tar cf - bl-content`));
    return;
  }
  restore();
}

export const test = base.extend<{ state: void }>({
  baseURL: async ({}, use) => {
    await use(process.env.BLUDIT_URL ?? `http://localhost:${port()}`);
  },
  state: [
    async ({}, use, testInfo) => {
      prepareState(path.basename(testInfo.file).slice(0, 2));
      await use();
    },
    { auto: true },
  ],
});

/** BaseTest.setUp: open the admin area (the login form). */
export async function openAdmin(page: Page): Promise<void> {
  await page.goto('/admin');
}

/** BaseTest.setUp + AdminLogin.setUsername/setPassword/login. */
export async function login(page: Page): Promise<void> {
  await openAdmin(page);
  await page.locator('#jsusername').fill(ADMIN);
  await page.locator('#jspassword').fill(PASSWORD);
  await page.locator('[name="save"]').click();
}
