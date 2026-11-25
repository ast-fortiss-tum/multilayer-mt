# MantisBT subject (BEWT `mantisbt-2.25.4`)

Playwright (TypeScript) port of the BEWT MantisBT suite
(<https://github.com/OlianasD/BEWT>, `mantisbt/explicit_wait/mantisbt-2.25.4`,
Java + Selenium + JUnit, 37 tests). MantisBT is also a subject of MAEWU
(Yandrapally & Mesbah, ICST 2021), whose per-operator DOM results can be
compared with ours.

## Run

```bash
./docker/setup.sh            # 4 instances: http://localhost:8989 ... :8992 (installed on first start)
npx playwright test          # from this directory; all 37 tests should pass (4 workers, one per instance)
# mutation testing (from the repository root)
node dist/src/cli.js run -c experiments/subjects/mantisbt.mlmt.json
```

`./docker/setup.sh N` starts N instances (one per Playwright/MultilayerMT
worker; `MANTIS_INSTANCES=N` sets the Playwright workers), `--reset` removes
them first, `--stop` stops them. Each instance is BEWT's
`docker-compose.yml` (`xlrl/mantisbt:2.25.4` + `mariadb:11.3.2`) as its own
compose project `mlmt-mantisbt-<k>`, installed with the steps of BEWT's
`base.Installer` (`docker/install.mjs`; administrator /
`e2eW3Bt3s71nGB3nchM4rK`).

## Mapping

One spec per Java test class, numbered in the order of BEWT's `TestSuite`:
`01-add-user.spec.ts` = `AddUserTest`, ..., `37-delete-multiple-projects.spec.ts`
= `DeleteMultipleProjectsTest`. Each spec performs the UI steps and the
assertions of its Java test, with the steps of the page objects
(`src/main/java/po`) written inline so that the test-script mutation operators
(which only mutate `*.spec.ts`) see them. `tests/support/mantis.ts` holds
`login` (BaseTest + `LoginPage`), the per-worker instance and the database
state.

## Test state: database snapshots

The BEWT tests depend on the suite order (test 1 creates username001, test 4
Project001, test 8 issue 0000001, ...) and read users, projects and issues by
table position (row 2 of the user list, the first project and issue,
"Viewing Issues 0 - 0 / 0"). Unique names, as in the Claroline port, would
keep tests independent but not those positions under parallel runs. Instead:

- `tests/support/snapshots/NN.sql` is the database just before test NN when the
  suite runs in BEWT's order from a fresh installation; every test restores its
  snapshot first (0.7 s), so it sees exactly the state it has in BEWT,
  including ids (issue `0000001`) and table rows;
- every parallel worker has its own instance, so restores never interfere:
  the instance is `MLMT_SLOT` (the MultilayerMT worker running the mutant) or
  Playwright's `TEST_PARALLEL_INDEX`.

Re-recording (e.g. after changing a test that creates state): start one
instance, restore `01.sql` (the fresh installation, recorded by
`mariadb-dump` right after `install.mjs`), then

```bash
MANTIS_RECORD=1 npx playwright test --workers=1
```

which dumps the database before every test from 02 on. Snapshots contain
session tokens of the recording run; they are not secrets (local instances only).

## Deviations from BEWT

| Topic | BEWT (Java) | Port | Why |
|---|---|---|---|
| Test independence | Tests share one instance and must run in suite order | Each test restores the database state of its position in the suite (snapshots), on an instance of its own worker | MultilayerMT runs the covering tests of each mutant, in parallel and repeatedly; the state must not depend on which tests ran before |
| How state is set up | (earlier tests) | `docker exec ... mariadb < NN.sql` in an automatic fixture | Outside the browser: neither traced nor mutated |
| `By.linkText(x)` | Displayed link with visible text `x` | `page.locator('a:visible', { hasText: /^\s*x\s*$/ }).first()` | MantisBT menus have hidden links with the same text (project switcher), and Font Awesome glyphs are part of Playwright's accessible names, so `getByRole('link', { name })` does not match |
| First-match semantics | `findElement` returns the first match (XPaths without row index: first project, first issue) | `.first()` on those locators | Playwright locators are strict |
| `isSubprojectPresent` | `false` when the subprojects form is absent (`NoSuchElementException`) | `expect(form with text x).toHaveCount(0)` | `not.toContainText` fails on a missing element |
| Waits | `WebDriverWait` (30 s) for visibility/clickability; `isProjectAbsent` waits for the text to disappear | Playwright auto-waiting and web-first assertions (15 s) | Equivalent synchronisation; immediate checks such as `isUserPresent` become waiting assertions (same verdict when the page is final) |
| `assertEquals(x, getText())` | Visible text | `toHaveText(x)` | Same semantics |
| `sendKeys` after `clear()` | Type into the field | `fill` | Same final value |
| Instances | One, `localhost:8989`, `restart: always` | N compose projects, ports 8989+k, no restart policy | Parallel workers; containers are started explicitly |
| `UpdateUserEmptyTest` | Expects the "username is already being used" error for an empty username | Kept as is (MantisBT 2.25.4 does show it) | Faithful port |

## MultilayerMT configuration

`../mantisbt.mlmt.json`. Page identity uses all query parameters (ids are
deterministic thanks to the snapshots); `pageKeyNormalize` maps the instance
ports to 8989 and the dated CSRF tokens in GET links
(`manage_proj_subproj_delete_token=...`) to a placeholder, so page keys and
endpoints are the same on every instance and in every run. MantisBT dispatches
on the PHP file, so network endpoints are path-based (default).
