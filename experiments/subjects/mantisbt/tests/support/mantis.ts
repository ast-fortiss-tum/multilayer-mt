/**
 * Test state, instances and login for the MantisBT port.
 *
 * The BEWT suite is order-dependent: AddUserTest creates username001,
 * AddProjectTest creates Project001, AddIssueTest reports issue 0000001, and
 * later tests read users, projects and issues by table position ("row 2 of
 * the user list", "the first issue", "Viewing Issues 0 - 0 / 0"). Unique names
 * cannot keep those positions stable when tests run in parallel, so instead:
 *
 * - every test starts from the database state that BEWT's suite order gives
 *   it: `support/snapshots/NN.sql` is the database just before test NN, recorded once
 *   by running the suite in order (`MANTIS_RECORD=1`, see the README);
 * - every parallel worker has its own MantisBT instance (app + database,
 *   `docker/setup.sh`, port 8989 + slot), so restores never interfere.
 *
 * The slot is `MLMT_SLOT` (set by MultilayerMT for each mutant run) or
 * Playwright's `TEST_PARALLEL_INDEX` (baseline/trace runs and plain
 * `npx playwright test`). Restores go through `docker exec`, outside the
 * browser, so they are neither recorded nor mutated.
 */
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { test as base, expect, Page } from '@playwright/test';

export { expect };

export const ADMIN = 'administrator';
export const PASSWORD = 'e2eW3Bt3s71nGB3nchM4rK';

// Next to this file: MultilayerMT copies only the test directory into its sandboxes.
const SNAPSHOTS = path.join(__dirname, 'snapshots');

export function slot(): number {
  return Number(process.env.MLMT_SLOT ?? process.env.TEST_PARALLEL_INDEX ?? 0);
}

function db(args: string[], input?: Buffer): Buffer {
  const container = `mlmt-mantisbt-${slot()}-mysql-1`;
  return execFileSync('docker', ['exec', '-i', container, ...args], { input, maxBuffer: 64 << 20 });
}

/** Restore the database of this slot to snapshot `nn` (or record it, with MANTIS_RECORD=1). */
function prepareState(nn: string): void {
  const file = path.join(SNAPSHOTS, `${nn}.sql`);
  if (process.env.MANTIS_RECORD) {
    // Recording: the suite runs in order on one instance; test 01 starts from
    // the fresh installation (snapshot 01, made by docker/setup.sh), every
    // later test from whatever the previous tests left.
    if (nn === '01') db(['mariadb', '-umantisbt', '-pmantisbt', 'bugtracker'], fs.readFileSync(file));
    else fs.writeFileSync(file, db(['mariadb-dump', '-umantisbt', '-pmantisbt', '--skip-comments', '--skip-dump-date', 'bugtracker']));
    return;
  }
  db(['mariadb', '-umantisbt', '-pmantisbt', 'bugtracker'], fs.readFileSync(file));
}

export const test = base.extend<{ state: void }>({
  baseURL: async ({}, use) => {
    await use(process.env.MANTIS_URL ?? `http://localhost:${8989 + slot()}`);
  },
  state: [
    async ({}, use, testInfo) => {
      prepareState(path.basename(testInfo.file).slice(0, 2));
      await use();
    },
    { auto: true },
  ],
});

/** Counterpart of BEWT's BaseTest.login() (LoginPage: username, then password). */
export async function login(page: Page): Promise<void> {
  await page.goto('/');
  await page.locator('[name="username"]').fill(ADMIN);
  await page.locator('.btn').first().click();
  await page.locator('[name="password"]').fill(PASSWORD);
  await page.locator('.btn').first().click();
}
