# Joomla subject (BEWT `joomla-4.2.0`)

Playwright (TypeScript) port of the BEWT Joomla suite
(<https://github.com/OlianasD/BEWT>, `joomla/explicit_wait/joomla-4.2.0`,
Java + Selenium + JUnit, 35 tests).

## Run

```bash
./docker/setup.sh            # 4 instances: http://localhost:8580 ... :8583 (administrator / dodicicaratteri)
npx playwright test          # from this directory; all 35 tests should pass (4 workers, one per instance)
# mutation testing (from the repository root)
node dist/src/cli.js run -c experiments/subjects/joomla.mlmt.json
```

`./docker/setup.sh N` starts N instances (one per Playwright/MultilayerMT
worker; `JOOMLA_INSTANCES=N` sets the Playwright workers), `--reset` removes
them first, `--stop` stops them. Each instance is BEWT's image
`olianasd/joomla4stile` (Joomla 4.2.0, Apache and MySQL in one container,
already installed and configured) named `mlmt-joomla-<k>`.

## Mapping

One spec per Java test class, numbered in the order of BEWT's `TestSuite`:
`01-admin-login.spec.ts` = `AdminLoginTest`, ...,
`35-delete-category.spec.ts` = `DeleteCategory`. Each spec performs the UI
steps and the assertions of its Java test, with the steps of the page objects
(`src/main/java/po`) written inline so that the test-script mutation operators
(which only mutate `*.spec.ts`) see them. `tests/support/joomla.ts` holds
`login` (BaseTest.setUp + `loginAsAdmin`, the front-end "Author Login"), the
per-worker instance and the database state.

As in BEWT, most tests log in on the front end, open "Site Administrator"
(a new tab: `page.waitForEvent('popup')`), log in to the back end there, and
at the end log out of both (`SiteAdminPageObject.logout`: back-end logout,
close the tab, front-end logout).

## Test state: database snapshots

The BEWT tests depend on the suite order (`AddUser` creates "Test User" for
`LoginAsNewUser`, `ChangePassword`, `AssignUserToGroup` and `DeleteUser`;
`AddNewArticle`, `AddCategory`, `AddGroup`, `AddField`, `AddFieldGroup`
create what later tests edit and delete) and select rows by position (second
user, tenth group, first field). As in the MantisBT, Kanboard and Bludit ports:

- `tests/support/snapshots/NN.sql` is the Joomla database (`mysqldump`) just
  before test NN when the suite runs in BEWT's order from the fresh image;
  every test restores its snapshot first, so it sees exactly the state it has
  in BEWT (Joomla keeps sessions in the database too);
- every parallel worker has its own instance, so restores never interfere:
  the instance is `MLMT_SLOT` (the MultilayerMT worker running the mutant) or
  Playwright's `TEST_PARALLEL_INDEX`;
- `live_site` is empty in the image's `configuration.php`, so URLs follow the
  request's host and port and need no rewriting.

Re-recording: start one fresh instance (`./docker/setup.sh --reset 1`), save
`docker exec mlmt-joomla-0 mysqldump --skip-comments --skip-dump-date -uadmin -pqMPx69UcBN2Z joomla_db > tests/support/snapshots/01.sql`,
then

```bash
JOOMLA_RECORD=1 JOOMLA_INSTANCES=1 npx playwright test --workers=1
```

which dumps the database before every test from 02 on.

## Deviations from BEWT

| Topic | BEWT (Java) | Port | Why |
|---|---|---|---|
| Test independence | Tests share one instance and must run in suite order | Each test restores the database state of its position in the suite (snapshots), on an instance of its own worker | MultilayerMT runs the covering tests of each mutant, in parallel and repeatedly |
| How state is set up | (earlier tests) | `docker exec ... mysql < NN.sql` in an automatic fixture | Outside the browser: neither traced nor mutated |
| Second tab | `switchTo().window(tabs.get(1))`; `driver.close()` and switch back on logout | `page.waitForEvent('popup')` for the admin tab; `admin.close()` on logout | Same steps |
| JS confirmations | `switchTo().alert().accept()` (once in `DeleteUser`, twice in `DeleteUserGroup`) | `admin.on('dialog', (d) => d.accept())` before the click | Playwright dismisses dialogs by default |
| TinyMCE body (`setBody`) | `switchTo().frame(...)`, `sendKeys` into `#tinymce` | `frameLocator(...).locator('#tinymce')`, click, `Control+End`, `pressSequentially` | `sendKeys` appends at the end of the existing text ("...platformEDITED") |
| Category picker (`AssignCategory`) | `sendKeys(cat)` + `ENTER` on the Choices.js search input | Click the picker first, then `pressSequentially` + `Enter` | The search input is hidden until the picker is opened; typed text does not filter the list otherwise |
| Menu-item type modal (`AddMenuItem*`) | Click the "Articles" heading in the modal iframe, then "Archived Articles" | Same, but the heading is clicked again while the item is still hidden (`expect(...).toPass()`) | Under load the first click can land before the modal's collapse script is ready |
| `By.linkText(x)` | Displayed link with visible text `x` | `page.locator('a:visible', { hasText: /^\s*x\s*$/ }).first()` | Menus contain icons and hidden duplicates |
| `findElement(By.linkText(x))` without wait (`ArchivedArticlesPage.containsArticle`) | Present in the DOM | `toBeAttached()` on the link | Same verdict |
| First-match semantics | `className = "alert-message"`, `"btn-primary"`, `"button-new"`, `"button-save"` | `.first()` | Playwright locators are strict |
| `getText().contains(x)` / negated | Immediate or waited check | `toContainText(x)` / `not.toContainText(x)`; first row filtered by text `toHaveCount(0)` (`isGroupPresentAtFirstRow`) | Same verdict when the page is final |
| `JavascriptExecutor.scrollTo` before clicks | Scroll, sleep 1 s | Playwright scrolls before clicking | Same |
| Group checkbox `By.id("1group_10")` | id | `[id="1group_10"]` | A CSS id cannot start with a digit |
| Waits | `WebDriverWait` (30 s) | Playwright auto-waiting and web-first assertions (15 s) | Equivalent synchronisation |
| `clear()` + `sendKeys` | Type | `fill` | Same final value |
| Instances | One container, `localhost:3000` | N containers, ports 8580+k | Parallel workers |

## MultilayerMT configuration

`../joomla.mlmt.json`. Joomla's back end dispatches on query parameters
(`?option=com_users&view=users`, `task=...`), so page keys use all query
parameters and network endpoints use `option`, `view` and `task`.
`pageKeyNormalize` maps the instance ports to 8580, the per-session CSRF
token parameter (`<32 hex>=1`) and the base64 `return=` URLs to placeholders.
