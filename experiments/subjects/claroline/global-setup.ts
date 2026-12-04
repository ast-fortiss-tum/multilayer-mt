import { execFileSync } from 'child_process';

/**
 * Before every Playwright run (one per mutant): delete all users except the
 * admin directly in the database. The per-test cleanup (tests/support/claro.ts)
 * does not run for tests that are interrupted, e.g. when --max-failures stops
 * the run at a mutant's first failing test, so users leak across runs; once
 * the admin user list overflows its first page, AddMultipleUsers (test 13)
 * fails with no mutation. BEWT restarts from the same database for each run.
 */
export default function globalSetup(): void {
  const sql =
    "DELETE p FROM cl_user_property p JOIN cl_user u ON u.user_id = p.userId WHERE u.username <> 'admin'; " +
    "DELETE r FROM cl_rel_course_user r LEFT JOIN cl_user u ON u.user_id = r.user_id WHERE u.username IS NULL OR u.username <> 'admin'; " +
    "DELETE FROM cl_user WHERE username <> 'admin';";
  try {
    execFileSync('docker', ['exec', 'mlmt-claroline', 'mysql', '-uroot', '-proot', 'claroline', '-e', sql], { stdio: 'ignore' });
  } catch {
    /* best effort: the database is checked by the gate runs */
  }
}
