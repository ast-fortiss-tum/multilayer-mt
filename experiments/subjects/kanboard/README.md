# Kanboard subject (BEWT `kanboard-1.2.15`)

Playwright (TypeScript) port of the BEWT Kanboard suite
(<https://github.com/OlianasD/BEWT>, `kanboard/explicit_wait/kanboard-1.2.15`,
Java + Selenium + JUnit, 30 tests).

## Run

```bash
./docker/setup.sh            # 4 instances: http://localhost:8280 ... :8283 (admin / admin)
npx playwright test          # from this directory; all 30 tests should pass (4 workers, one per instance)
# mutation testing (from the repository root)
node dist/src/cli.js run -c experiments/subjects/kanboard.mlmt.json
```

`./docker/setup.sh N` starts N instances (one per Playwright/MultilayerMT
worker; `KANBOARD_INSTANCES=N` sets the Playwright workers), `--reset` removes
them first, `--stop` stops them. Each instance is BEWT's container
(`kanboard/kanboard:v1.2.15`, no post-installation steps) named
`mlmt-kanboard-<k>`.

## Mapping

One spec per Java test class, numbered in the order of BEWT's `TestSuite`:
`01-add-new-project.spec.ts` = `AddNewProject`, ...,
`30-add-new-currency-rate.spec.ts` = `AddNewCurrencyRate`. Each spec performs
the UI steps and the assertions of its Java test, with the steps of the page
objects (`src/main/java/po`) written inline so that the test-script mutation
operators (which only mutate `*.spec.ts`) see them. `tests/support/kanboard.ts`
holds `login` (BaseTest + `LoginPage`), the per-worker instance and the
database state.

## Test state: database snapshots

As in BEWT's MantisBT suite, the tests depend on the suite order
(`AddNewProject` creates "Test 2", `AddNewTask` creates "task 3", later tests
open the first project, the first search result, the first user). As in the
MantisBT port:

- `tests/support/snapshots/NN.sqlite` is Kanboard's SQLite database just before
  test NN when the suite runs in BEWT's order from a fresh container; every
  test restores its snapshot first (`docker exec ... cat > db.sqlite`), so it
  sees exactly the state it has in BEWT;
- every parallel worker has its own instance, so restores never interfere:
  the instance is `MLMT_SLOT` (the MultilayerMT worker running the mutant) or
  Playwright's `TEST_PARALLEL_INDEX`.

Re-recording: start one fresh instance (`./docker/setup.sh --reset 1`), open
it once so that Kanboard creates its database, copy it to `01.sqlite`
(`docker exec mlmt-kanboard-0 cat /var/www/app/data/db.sqlite > tests/support/snapshots/01.sqlite`),
then

```bash
KANBOARD_RECORD=1 npx playwright test --workers=1
```

which copies the database before every test from 02 on.

## Deviations from BEWT

| Topic | BEWT (Java) | Port | Why |
|---|---|---|---|
| Test independence | Tests share one instance and must run in suite order | Each test restores the database state of its position in the suite (snapshots), on an instance of its own worker | MultilayerMT runs the covering tests of each mutant, in parallel and repeatedly |
| How state is set up | (earlier tests) | `docker exec` copies the SQLite file in an automatic fixture | Outside the browser: neither traced nor mutated |
| `By.linkText(x)` | Displayed link with visible text `x` | `page.locator('a:visible', { hasText: /^\s*x\s*$/ }).first()` | Kanboard links contain icon glyphs, and dropdown menus have hidden links with the same text |
| First-match semantics | `@FindBy`/`findElement` return the first match (`className = "form-errors"`, `"title"`) | `.first()` on those locators | Playwright locators are strict |
| `firstProjectIsNot`, `firstUserIsNot` | `invisibilityOfElementWithText` (waits until the first row no longer shows the text) | `expect(first row filtered by exact text).toHaveCount(0)` | Same verdict, waiting |
| `getSelectedLanguage` | `Select.getFirstSelectedOption().getText()` | `expect(select option:checked).toHaveText(x)` | Same semantics |
| `getPublicRefreshInterval` | `getAttribute("value")` | `toHaveValue(x)` | Same semantics |
| `assertTrue(getText().contains(x))` | Substring | `toContainText(x)` | Same semantics |
| Waits | `WebDriverWait` (30 s) for visibility/clickability/text | Playwright auto-waiting and web-first assertions (15 s) | Equivalent synchronisation |
| `sendKeys` into an empty field, `clear()` + `sendKeys` | Type | `fill` | Same final value (all fields are empty, or cleared first, in BEWT) |
| `sendKeys(Keys.RETURN)` in the search box | Enter | `press('Enter')` | Same |
| Instances | One container, `localhost:8080` | N containers, ports 8280+k | Parallel workers; 8080 is used by the MediaWiki subject |

## MultilayerMT configuration

`../kanboard.mlmt.json`. Kanboard dispatches on query parameters
(`?controller=...&action=...`), so page keys use all query parameters (ids are
deterministic thanks to the snapshots) and network endpoints use `controller`
and `action`. `pageKeyNormalize` maps the instance ports to 8280 and the CSRF
tokens in GET links (`csrf_token=...`) to a placeholder.
