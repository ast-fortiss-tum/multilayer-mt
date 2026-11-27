# Bludit subject (BEWT `bludit-3.13.1`)

Playwright (TypeScript) port of the BEWT Bludit suite
(<https://github.com/OlianasD/BEWT>, `bludit/explicit_wait/bludit-3.13.1`,
Java + Selenium + JUnit, 25 tests plus the `Installer`).

## Run

```bash
./docker/setup.sh            # 4 instances: http://localhost:8380 ... :8383 (admin / e2eW3Bt3s71nGB3nchM4rK)
npx playwright test          # from this directory; all 25 tests should pass (4 workers, one per instance)
# mutation testing (from the repository root)
node dist/src/cli.js run -c experiments/subjects/bludit.mlmt.json
```

`./docker/setup.sh N` starts N instances (one per Playwright/MultilayerMT
worker; `BLUDIT_INSTANCES=N` sets the Playwright workers), `--reset` removes
them first, `--stop` stops them. Each instance is BEWT's container
(`bludit/docker:3.13.1`) named `mlmt-bludit-<k>`. The instances need no
installation: every test restores the installed state from a snapshot.

## Mapping

One spec per Java test class, numbered in the order of BEWT's `TestSuite`
(without `Installer`, which becomes `docker/install.mjs`):
`01-add-content.spec.ts` = `AddContentTest`, ...,
`25-empty-login-fails.spec.ts` = `EmptyLoginFailsTest`. Each spec performs the
UI steps and the assertions of its Java test, with the steps of the page
objects (`src/main/java/po`) written inline so that the test-script mutation
operators (which only mutate `*.spec.ts`) see them. `tests/support/bludit.ts`
holds `login` (BaseTest + `AdminLogin`), the per-worker instance and the
content state.

## Test state: content snapshots

The BEWT tests depend on the suite order (`AddContentTest` creates "Test
Content", `AddUserTest` creates usertest, `AddCategoryTest` creates
Category001; later tests edit the first or third content, the second user).
As in the MantisBT and Kanboard ports:

- `tests/support/snapshots/NN.tar` is Bludit's `bl-content` directory
  (flat-file databases, pages, uploads) just before test NN when the suite
  runs in BEWT's order from a fresh installation; every test restores its
  snapshot first, so it sees exactly the state it has in BEWT;
- every parallel worker has its own instance, so restores never interfere:
  the instance is `MLMT_SLOT` (the MultilayerMT worker running the mutant) or
  Playwright's `TEST_PARALLEL_INDEX`;
- Bludit stores its own URL (with the port) in `databases/site.php`; a restore
  rewrites it to the port of the instance.

Re-recording: start one fresh instance (`./docker/setup.sh --reset 1`), run
`node docker/install.mjs` (BEWT's `Installer`), save
`docker exec mlmt-bludit-0 sh -c 'cd /usr/share/nginx/html && tar cf - bl-content' > tests/support/snapshots/01.tar`,
then

```bash
BLUDIT_RECORD=1 npx playwright test --workers=1
```

which saves `bl-content` before every test from 02 on.

## Deviations from BEWT

| Topic | BEWT (Java) | Port | Why |
|---|---|---|---|
| Test independence | Tests share one instance and must run in suite order | Each test restores the content state of its position in the suite (snapshots), on an instance of its own worker | MultilayerMT runs the covering tests of each mutant, in parallel and repeatedly |
| How state is set up | (earlier tests; `Installer` first) | `docker exec` unpacks `bl-content` in an automatic fixture | Outside the browser: neither traced nor mutated |
| `By.linkText(x)` | Displayed link with visible text `x` | `page.locator('a:visible', { hasText: /^\s*x\s*$/ }).first()` | Sidebar links contain icon glyphs |
| First-match semantics | `findElement` returns the first match | `.first()` where an XPath can match several elements | Playwright locators are strict |
| Select2 pickers (`setParent`, `setHome`) | Click, type, `waitForTextToBe` on the result, click it | Same steps; the wait is a web-first `toHaveText` | Equivalent synchronisation |
| `assertFalse(text.contains(x))` (`containsElement`, `containsUser`, `containsCategory`, `getFirstContentTitle`) | Immediate check | `expect(...).not.toContainText(x)` (waiting) | Same verdict when the page is final |
| `getAttribute("value")`, `waitForAttributeToBe("value", x)` | Field value | `toHaveValue(x)` | Same semantics |
| `getAttribute("title")` | Attribute | `toHaveAttribute('title', x)` | Same semantics |
| `Select.getFirstSelectedOption().getText()` | Selected option text | `expect(select option:checked).toHaveText(x)` | Same semantics |
| `isAlertVisible` | `waitClickabilityRefreshed(#alert).isDisplayed()` | `toBeVisible()` | Same semantics |
| Waits | `WebDriverWait` (30 s) | Playwright auto-waiting and web-first assertions (15 s) | Equivalent synchronisation |
| `sendKeys` into an empty field, `clear()` + `sendKeys` | Type | `fill` | Same final value |
| Instances | One container, `localhost:8080` | N containers, ports 8380+k | Parallel workers; 8080 is used by the MediaWiki subject |

## MultilayerMT configuration

`../bludit.mlmt.json`. Bludit routes on the path (`/admin/edit-content/<slug>`),
so page keys and network endpoints are path-based; `pageKeyNormalize` maps
the instance ports to 8380.
