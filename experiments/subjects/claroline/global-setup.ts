import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Before every Playwright run (one per mutant): restore the pristine Claroline
 * database (docker/snapshot/claroline.sql, dumped from a fresh container of
 * BEWT's image: only the admin user, no courses). The per-test cleanup
 * (tests/support/claro.ts) does not run for tests that are interrupted, e.g.
 * when --max-failures stops the run at a mutant's first failing test, so users
 * and courses leak across runs and make unmutated tests fail: leftover users
 * push new ones off the first page of the user list (AddMultipleUsers),
 * leftover password-protected courses come first in the course search
 * (EnrolUser). BEWT restarts from the same database for each run.
 *
 * The snapshot is looked up next to this file and in the claroline subject
 * (the suite variants share it).
 */
export default function globalSetup(): void {
  const candidates = [
    path.join(__dirname, 'docker', 'snapshot', 'claroline.sql'),
    path.join(__dirname, '..', '..', 'claroline', 'docker', 'snapshot', 'claroline.sql'),
  ];
  const dump = candidates.find((f) => fs.existsSync(f));
  if (!dump) throw new Error(`Claroline snapshot not found: ${candidates.join(', ')}`);
  execFileSync('docker', ['exec', '-i', 'mlmt-claroline', 'mysql', '-uroot', '-proot'], {
    input: fs.readFileSync(dump),
    stdio: ['pipe', 'ignore', 'ignore'],
  });
}
