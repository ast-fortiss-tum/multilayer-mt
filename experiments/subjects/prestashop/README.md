# PrestaShop subject (BEWT `prestashop-1.7.8.5`)

Playwright (TypeScript) port of the BEWT PrestaShop suite
(<https://github.com/OlianasD/BEWT>, `prestashop/explicit_wait/prestashop-1.7.8.5`,
Java + Selenium + JUnit, 33 tests in `TestSuite`).

## Run

```bash
./docker/setup.sh            # 4 instances: http://localhost:8480 ... :8483 (installed on first start, ~1.5 min each)
npx playwright test          # from this directory; all 33 tests should pass (4 workers, one per instance)
# mutation testing (from the repository root)
node dist/src/cli.js run -c experiments/subjects/prestashop.mlmt.json
```

`./docker/setup.sh N` starts N instances (one per Playwright/MultilayerMT
worker; `PRESTASHOP_INSTANCES=N` sets the Playwright workers), `--reset`
removes them first, `--stop` stops them. Each instance is BEWT's deployment
(`mysql:5.7` as `some-mysql` + `prestashop/prestashop:1.7.8.5` with
`DB_SERVER=some-mysql`) as its own compose project `mlmt-prestashop-<k>`
(`docker/docker-compose.yml`). A new instance is installed by
`docker/install.mjs`, which ports BEWT's `tests.Installer` (wizard), the
README's post-installation steps (`rm -rf install`, `mv admin administrator`)
and `tests.StopOnboarding`. The back office is
`http://localhost:848k/administrator/` (admin@prestashop.com /
`e2eW3Bt3s71nGB3nchM4rK`).

## Mapping

One spec per Java test class, numbered in the order of BEWT's `TestSuite`:
`01-add-new-product.spec.ts` = `AddNewProduct`, ...,
`33-edit-employee.spec.ts` = `EditEmployee`. Each spec performs the UI steps
and the assertions of its Java test, with the steps of the page objects
(`src/main/java/po`, including the `AdminSidebar` navigation) written inline so
that the test-script mutation operators (which only mutate `*.spec.ts`) see
them. `tests/support/prestashop.ts` holds `login` (BaseTest + `PrestaLogin`),
the per-worker instance and the database state. `RegisterEmployee_NoPermission`
is not part of BEWT's `TestSuite` and is not ported; `Installer` and
`StopOnboarding` are `docker/install.mjs`.

## Test state: database snapshots

The BEWT tests depend on the suite order: `AddNewProduct` creates
"Blue Jacket3", which `EditProduct` renames as the first product of the catalog
and `OutOfStockValidity` orders ("Blue", 4 units, none in stock);
`EditCategory` edits the category created by `AddNewCategory` by its row id
(`tr_2_10_3`); `RemoveSupplier`, `EditAddress` and `EditEmployee` pick table
rows by position. As in the MantisBT port:

- `tests/support/snapshots/NN.sql` is the database (`mysqldump --databases
  prestashop`) just before test NN when the suite runs in BEWT's order from a
  fresh installation; every test restores its snapshot first (about 0.6 s), so
  it sees exactly the state it has in BEWT, including ids and table rows;
- PrestaShop stores its domain with the port (`ps_shop_url`,
  `PS_SHOP_DOMAIN(_SSL)` in `ps_configuration`), so a restore rewrites it to
  the instance's port;
- every parallel worker has its own instance, so restores never interfere:
  the instance is `MLMT_SLOT` (the MultilayerMT worker running the mutant) or
  Playwright's `TEST_PARALLEL_INDEX`.

Admin URLs carry tokens: the legacy controllers' `token=` is an md5 of the
installation's cookie key, the controller and the employee, and Symfony pages
carry a per-session CSRF `_token=`. To keep `token=` identical on every
instance and across runs, `docker/parameters.php` (the `app/config/parameters.php`
of the installation the snapshots were recorded on: cookie keys and secret)
replaces the generated one on every instance after its installation; the
`_token` values are normalised in the MultilayerMT configuration. These keys
only protect local test instances.

MySQL keeps its data directory in memory (`tmpfs`) and InnoDB does not sync
to disk: a restore re-creates the whole database, so nothing needs to survive
a container restart (`setup.sh` restores `01.sql` on every start).

Re-recording (e.g. after changing a test that creates state):

```bash
./docker/setup.sh --record                                 # re-install instance 0; saves docker/parameters.php and snapshots/01.sql
PRESTASHOP_RECORD=1 PRESTASHOP_INSTANCES=1 npx playwright test --workers=1
```

which dumps the database before every test from 02 on. Snapshots contain
session data of the recording run; they are not secrets (local instances only).

## Deviations from BEWT

| Topic | BEWT (Java) | Port | Why |
|---|---|---|---|
| Test independence | Tests share one instance and must run in suite order | Each test restores the database state of its position in the suite (snapshots), on an instance of its own worker | MultilayerMT runs the covering tests of each mutant, in parallel and repeatedly; the state must not depend on which tests ran before |
| How state is set up | (earlier tests; `Installer`, post-installation steps and `StopOnboarding` first) | `docker exec ... mysql < NN.sql` plus an `UPDATE` of the shop domain in an automatic fixture | Outside the browser: neither traced nor mutated |
| Installation | `Installer` (Chrome `--lang=it`), manual `rm`/`mv` in the container, `StopOnboarding` | One script, `docker/install.mjs`: same wizard steps with browser locale `it-IT`, the `rm`/`mv` through `docker exec`, the onboarding steps; requests to prestashop.com are blocked during the wizard | `--lang=it` makes the wizard pick Italy (EUR, IT tax rules), which the tax tests expect (`€12.20`, "IT Standard Rate (22%)"); the wizard's embedded prestashop.com iframe/scripts stall page loads |
| Cookie keys | Whatever the installation generates | Committed `docker/parameters.php` on every instance | Deterministic legacy `token=` parameters across instances and runs (page keys, endpoints) and snapshots usable on every instance |
| MySQL | `mysql:5.7`, data on disk | Same image, data in `tmpfs`, `--innodb-flush-log-at-trx-commit=0 --innodb-doublewrite=0 --skip-log-bin` | A restore takes ~0.6 s instead of ~30 s |
| `By.linkText(x)` (install only) | Displayed link with visible text `x` | `page.locator('a:visible', { hasText: /^\s*x\s*$/ }).first()` | As in the other ports |
| First-match semantics | `@FindBy`/`findElement` return the first match (login form fields, which the hidden password-reset form repeats; sidebar/tab ids; `alert-success`, `alert-text`, `alert-danger`; first table row) | `.first()` on those locators | Playwright locators are strict |
| `sendKeys` on a `<select>` (`AddNewStatePage`: country "Italy", zone "Europe") | Typing selects the first option starting with the text | `selectOption({ label })` | Same selected option |
| `clear()` + `sendKeys` (category name, product pre-tax price) | Type | `clear()` + `pressSequentially` | These forms react to key events: with `fill`, the category form is not submitted and the final price is not recomputed |
| `sendKeys` into an empty field, `clear()` + `sendKeys` elsewhere | Type | `fill` | Same final value |
| Select2 tax rule (`chooseTaxRules22/10`) | Click, type the rule, `Keys.ENTER` | `fill` + `press('Enter')` | Same |
| `getAttribute("validationMessage")` (empty address, brand, supplier, employee fields) | HTML5 validation message | `toHaveJSProperty('validationMessage', 'Please fill out this field.')` | Same value (Chromium, en-US) |
| `waitForTextToBe(x)` on multi-line alerts (`"×\nThere are 2 errors.\n..."`) | `getText()` (rendered text with line breaks) equals `x` | `toHaveText(x, { useInnerText: true })` | Rendered text; Playwright normalises whitespace on both sides |
| `waitForTextToBe`, `waitForTextToBeContained` | `WebDriverWait` (30 s) | `toHaveText`, `toContainText` (15 s) | Equivalent synchronisation |
| Waits | `waitClickability`/`waitVisibility` before clicks, `scrollTo` | Playwright auto-waiting (and scrolling) | Equivalent synchronisation |
| Instances | One instance, `localhost:8080` | N compose projects, ports 8480+k | Parallel workers; 8080 is used by the MediaWiki subject |

## MultilayerMT configuration

`../prestashop.mlmt.json`. The back office mixes legacy controllers
(`index.php?controller=AdminStates&addstate&token=...`) and Symfony routes
(`index.php/sell/catalog/products/new?_token=...`). Page keys use all query
parameters (ids are deterministic thanks to the snapshots); network endpoints
use the path plus `controller` and `action` (legacy AJAX calls such as
`controller=AdminDashboard&action=...`). `pageKeyNormalize` maps the instance
ports to 8480 and the `token`/`_token` values to a placeholder, so page keys
and endpoints are the same on every instance and in every run.
