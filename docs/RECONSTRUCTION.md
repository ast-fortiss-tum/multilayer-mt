# Reconstruction notes

This codebase was rebuilt from the thesis PDF alone; the original code was not
available. This document maps thesis sections to code and lists every place
where the thesis leaves a detail open, along with the decision taken.
Nothing here claims to match the original implementation byte for byte.

## Mapping thesis → code

| Thesis | Code |
|---|---|
| Fig. 4.1 architecture: Mutation Engine | `src/engine/engine.ts` |
| Fig. 4.1: Coverage map / trace analysis | `src/runtime/fixture.ts` (trace mode), `src/browser/recorder.ts` |
| Sec. 4.3 PWE selector, Table 4.3, Eq. 4.1 | `src/pwe/pwe.ts` |
| Table 4.2 and Sec. 4.2.1 operator catalog (51) | `src/operators/catalog.ts` |
| DOM layer operators (32) | `src/browser/domMutator.ts` |
| Network layer operators (11) | `src/operators/network/payload.ts`, `src/operators/network/runtime.ts` |
| Test-script layer operators (8) | `src/operators/test/astMutator.ts` |
| Sandbox (`.mutants/`, temporary AST-transformed copies) | `src/engine/sandbox.ts` |
| Test executor | `src/engine/executor.ts` |
| Result classifier, Fig. 4.4 / Fig. 5.1, metrics of Sec. 5.2 | `src/engine/classifier.ts` |
| Sec. 4.5 step 3, mutant generation | `src/engine/generator.ts` |
| Sec. 4.5 step 6, JSON+HTML report; Ch. 5 tables | `src/report/report.ts` |
| Ch. 5 procedure (7 apps × PWE-4/8/16) | `experiments/run-study.sh` |

## Decisions where the thesis is underspecified

### Trace collection
The thesis says "Playwright records all page interactions … analyze the trace".
Parsing Playwright trace archives is fragile across versions. Instead, a runtime
fixture injects an in-page recorder (capture-phase listeners for click / input /
focusin / mouseover) and takes element snapshots on load and after DOM changes.
Network responses are recorded with `context.on('response')`, together with a
shape summary of JSON bodies.
- A `fill`/`type` burst of `input` events counts as one fill.
- The `focus` and `mouseover` that a click produces are not counted separately.
- An interaction is credited to the nearest interactive ancestor (`button`, `a`,
  form controls, `label`, `[role=button|link]`, `[onclick]`).

### Injecting mutations without changing the tests
Playwright offers no hook to instrument an unmodified suite. Like the thesis's
test-script sandbox, every run executes a copy of the test directory whose
`@playwright/test` imports point to a fixture that re-exports Playwright and
overrides the `context` fixture. Tests that create contexts manually through
`browser.newContext()` are not instrumented.

### PWE normalisation
Sec. 4.3 gives the scores in points. The case study uses I, V, S in [0, 1]. The
points are normalised as follows: interaction / max interaction on the same
page, visibility / 25, semantic / 20. Elements whose semantic tag is not listed
(e.g. `h1`, `img`, `li`) get S = 0. Pages are identified by origin + path + the
query parameters chosen with `pageKeyQuery`.
Not in the thesis: `operatorSet` selects the 51 thesis operators (`thesis`, used by all replication configs) or the literature library (`literature`, `all`). `pageKeyNormalize` applies regex rewrites to page keys and
network endpoints. Suites that create data with run-unique names (the
MediaWiki port, `experiments/subjects/mediawiki`) put those names in URLs;
without normalisation the trace run and the mutant runs would see different
pages and no DOM mutant would ever be applied.

### DOM operator details
- Element operators also re-apply to elements that appear later (SPA
  re-rendering) via a `MutationObserver`. Applied nodes are marked with
  `data-mlmt-mutated`.
- `CDM.text.*` operate on descendant text nodes, so that the element structure
  is kept intact.
- `CDM.input.prependWhitespace` pads the value on change/blur/submit/click/Enter.
- `EVD.click.stopPropagation` uses a non-capturing listener on the target. A
  capturing one would also suppress the target's own handlers, which goes beyond
  the intent "parent handler not triggered".
- `EVD.click.delay` / `EVD.submit.delay` cancel the event and replay it after a
  random delay in [300, 800] ms (seeded).
- `TIM.node.removeSafe`, `SFM.script.fail` and `SFM.stylesheet.fail` are
  page-scoped: one mutant per page, or one per external resource for SFM.
  Parser-inserted resources are fetched before any DOM rewrite can happen, so
  SFM additionally fails the request with a 404 at the network boundary.
- `TIM.form.reorderFields` and `EVD.submit.delay` target the enclosing form and
  are deduplicated per form.
- `ATD.alt.delete` / `BSM.img.break` also apply to images inside the PWE (e.g. a
  logo inside a link). `ARM.role.modify` also maps implicit roles
  (button → link, …).
- `PVM.pattern.break` decrements the first `{n}` / `{n,m}` quantifier, otherwise
  turns `+` into `*`, otherwise uses the impossible pattern `(?!)`.

### Network operator details
- Targets are endpoints (`METHOD origin+path`, query ignored) observed during
  tracing for the configured resource types (default: xhr, fetch, document) on
  the application's origin(s). Applications that dispatch on a parameter
  (MediaWiki's `index.php?action=…`, `api.php` with `action` in the query or the
  form-encoded POST body) collapse to a handful of endpoints this way, and one
  mutant then hits every action at once. `network.endpointQuery` names the
  parameters that are part of the endpoint key (the thesis does not say how it
  identified endpoints). Body parameters are read from urlencoded and multipart
  bodies (VisualEditor saves are multipart) and count only for names the query
  does not set. On MediaWiki at PWE-8 the default gave 23 endpoints (253 thesis
  network mutants, 6 % of all, vs 39 % in thesis Table 5.7); `["action", "title",
  "list", "prop", "meta", "paction"]` gives 64 endpoints (704 mutants, 15 %), e.g.
  `POST api.php?action=visualeditoredit&paction=save` separate from `action=options`.
- Every endpoint gets all 11 operators (as in the thesis, where most network
  mutants are skipped). Payload operator parameters are inferred from the
  observed JSON when the thesis default field (`userId`, `username`, `age`,
  `status`) is not present.
- Requests reached only through an HTTP redirect cannot be intercepted by
  Playwright, so their mutants are SKIPPED.
- Interception itself adds a little latency. That can expose real races in the
  application. The demo app has one (a todo added before the initial load
  finishes gets overwritten).

### Test-script operator details
- Sites are found on the AST and applied as text edits, so formatting and line
  numbers stay intact. One mutant is generated per site, up to
  `test.maxSitesPerOperator` per file. A (file, operator) pair with no site
  becomes a single SKIPPED mutant, consistent with the thesis's high skip rate
  for this layer.
- AOL/AOT matcher maps extend the thesis defaults (`toEqual ↔ toContain`) with
  the Playwright web-first matchers (`toHaveText ↔ toContainText`, …).
- SOG rewrite rules: `tag#id → tag`, `tag[attr] → tag`, `.a.b → .a`,
  `ancestor > child → child`, `#id → [id]`, `getByRole(r, {name}) → getByRole(r)`.
  The thesis example `#login-btn → .btn` needs knowledge of the element's class,
  which a static rewrite does not have.
- SOS appends `:nth-child(3)` to CSS selectors and `.nth(2)` to `getBy*` locators.

### Execution and classification
- A baseline run without instrumentation comes first. Only tests that pass in
  the baseline can kill a mutant.
- By default only the test files that reached the mutated page or endpoint are
  run (`testSelection: "covering"`); `"all"` runs the full suite as in Sec. 4.5.
- Mutants run in parallel (`workers`, default 4), each in its own Playwright
  process with one worker, retries 0, and a fresh browser context per test.
- DOM and network mutants that were never applied during the run are SKIPPED.
  This is the runtime "pre-check".
- Gap categories of survived mutants (Table 5.6) are assigned by operator
  family: timing (EVD delays, NLF/NLR/NOR/NOD, TWR/TWA), error handling
  (NSO/NLT/payload/SFM/BSM/RLB), and weak assertions (all others).
- The speedup in the aggregate is the sum of the per-mutant run times divided by
  the wall time.

## Corrections to the thesis operators found while replicating

These changed the behaviour of thesis operators after the initial reconstruction.
Mutant counts and outcomes of a study run can differ from earlier runs because of them.

- **DOM mutations are applied while the page is parsed** (complete elements only),
  not at `DOMContentLoaded`. Tests can act on elements before then (slow pages),
  so mutants on such elements survived although they were reported as applied.
  First pilot on MediaWiki: DOM score 11.3 % → 14.0 % on the same 200 mutants.
- **`SOG.selector.generalize` and `SOS.selector.specialize` never mutate a value,
  key or event-name argument.** `locator.press('Enter')` became `press("*")` and
  `locator.fill('Real Name 001')` became `fill('001')`: invalid mutants whose
  outcome was arbitrary. Only the selector argument is mutated (the
  `page.fill(selector, value)` form still is).
- **String-literal rewriting escapes correctly** (newlines, `${`, backticks in
  template literals), so thesis test operators cannot emit invalid TypeScript.

Known limitation shared by the thesis and some literature operators: the DOM mutator
re-resolves an element's selector on every DOM change, and the recorder's selectors
use positional `:nth-of-type`. After a structural mutation (remove, move, swap) a
selector can match a sibling and the mutation spreads. Literature operators that
are structural guard against it with a once-per-document flag; the thesis operators
do not.

## Replication vs. thesis results (Chapter 5)

The thesis PDF is in [`thesis-gozutok-2025.pdf`](thesis-gozutok-2025.pdf) and the
MAEWU paper (Yandrapally & Mesbah, ICSME 2021) in [`maewu.pdf`](maewu.pdf).
The thesis's numbers cannot serve as targets to reproduce. They are inconsistent with
each other and were measured on suites that were never published.

**Different suites.** Sec. 5.3 says BEWT ships Playwright suites and gives MediaWiki
11 tests (Table 5.2). BEWT ships Java/Selenium suites; its MediaWiki suite has 27
tests (`baseline`) or 28 (`explicit_wait`). Our port follows `explicit_wait`.

**Internal inconsistencies:**

| Where | What |
|---|---|
| Table 5.5 vs 5.4 | per-app rows sum to 2,299 executed / 1,358 killed / 126.1 min; Table 5.4 reports 4,199 / 2,519 / 136.3 min |
| Table 5.5 | Claroline and MantisBT rows are identical (267 / 149 / 118 / 55.8 % / 14.5 min) |
| Table 5.5 vs 4.4 | the Bludit row (43 / 28 / 15 / 65.1 %) equals the MediaWiki case study of Table 4.4 / Listing 4.2 |
| Table 5.7 vs 5.4 | killed per layer sums to 2,705 (score 64.4 %), not 2,519 (60.0 %); survived to 1,494, not 1,680 |
| Table 5.8 | 3.31 s per mutant × 4,199 = 232 min, but the total is 136.3 min (1.95 s per mutant) |
| Table 5.3 vs 5.4 | about 1,400 generated mutants per app (200 + 400 + 800) vs a mean of 1,017 |
| Listing 4.2 | 43 mutants in 29 s (0.7 s each, full suite in a fresh browser), while one example kill takes 5.2 s |
| Table 5.6 | gap categories from manual inspection; ours are assigned by operator (see above) |

**First MediaWiki pilot** (PWE-8, 200 sampled thesis mutants, `pilot200-after-dom-timing-fix`):

| | Thesis | Pilot |
|---|---|---|
| MediaWiki mutation score | 60.1 % | 21.6 % (38 / 176) |
| DOM / network / test-script score (thesis: all apps) | 60.1 / 81.9 / 50.0 % | 14.0 / 33 (n = 3) / 69.6 % |
| Generated mutants at PWE-8 | ~400 per app | 4,216 |
| Share DOM / network / test of generated | 42 / 39 / 19 % | 81 / 6 / 13 % |
| Time per executed mutant | 1.95 or 3.31 s | ~7.1 s wall time (4 workers) |

**The DOM layer agrees with MAEWU, not with the thesis.** The thesis cites MAEWU
for its 60 % score being "common" (Sec. 5.5.1). But MAEWU, which mutates the dynamic
DOM like our DOM layer, reports a mutation score of 0.20 over six apps (300 mutants,
of which 278 were manually checked as non-equivalent). The per-operator numbers match
our pilot closely:

| Operator family | MAEWU (Table VIII) | Pilot |
|---|---|---|
| SVM (style visibility) | 0.23 | 0.19 (8 / 42, all SVM variants) |
| CDM (content delete) | 0.18 | 0.24 (6 / 25, all CDM variants) |
| EHDM (event handler delete) | 0.00 | 0.00 (0 / 9) |
| TIM (tree insert) | 0.03 | 0.00 (0 / 21) |
| AAM (MAEWU: attribute add; thesis: attribute mutations) | 0.00 | 0.00 (0 / 3) |
| AMM (attribute modify) | 0.42 | 0.11 (1 / 9) |
| All DOM | 0.20 | 0.14 |

MAEWU also gives the same explanation for EHAM/EHDM that we found on MediaWiki: the
browser's own default behaviour (e.g. following a plain `<a href>`) survives the removal
of JavaScript listeners. MAEWU's subjects include Claroline and MantisBT, which are
also BEWT subjects, so the same per-operator comparison can be repeated on them
once they are ported.

Consequence for the study: it is reported as a replication on the BEWT suites. The
thesis's qualitative claims are tested as hypotheses: layer ordering (network > DOM
> test script), the effect of the PWE limit, and the layer skip rates. Its absolute
numbers are not used as targets. For the DOM layer, MAEWU's per-operator scores are
the external reference.

### Full study: all seven apps (November–December 2026)

All mutants at PWE-4/8/16, unsampled, operator set `thesis`, 4 workers,
`stopOnFirstFailure` (a mutant's run ends at its first failing test). The largest
level ran in full and the smaller ones are nested subsets that reuse its results
(`--resume`). Reports: `experiments/results/<app>/full-pwe{4,8,16}.json`; tables
from `scripts/analyze-study.js` in `experiments/results/<app>/study-analysis.md`.
Score = killed / executed (killed + survived).

| App | PWE-4 | PWE-8 | PWE-16 | Thesis (Table 5.5) |
|---|---|---|---|---|
| Bludit | 35.6 (453 / 1,274) | 28.2 (523 / 1,854) | 17.6 (531 / 3,011) | 65.1 (28 / 43) |
| Claroline | 35.0 (956 / 2,730) | 26.3 (1,075 / 4,091) | 16.3 (1,123 / 6,902) | 55.8 (149 / 267) |
| Joomla | 31.2 (705 / 2,257) | 24.3 (813 / 3,352) | 16.8 (858 / 5,097) | 60.0 (307 / 512) |
| Kanboard | 38.9 (437 / 1,122) | 38.6 (510 / 1,322) | 37.4 (543 / 1,451) | 59.0 (82 / 139) |
| MantisBT | 31.4 (543 / 1,728) | 27.2 (626 / 2,299) | 20.8 (635 / 3,060) | 55.8 (149 / 267) |
| MediaWiki | 31.1 (692 / 2,222) | 20.4 (743 / 3,644) | 11.7 (748 / 6,402) | 60.1 (271 / 451) |
| PrestaShop | 24.4 (627 / 2,574) | 17.3 (667 / 3,866) | 11.3 (717 / 6,338) | 60.0 (372 / 620) |

Per layer (network and test-script mutants do not depend on the PWE level):

| App | DOM PWE-4 | DOM PWE-8 | DOM PWE-16 | Network | Network skipped | Test script |
|---|---|---|---|---|---|---|
| Bludit | 25.6 | 20.0 | 11.3 | 27.5 (19 / 69) | 140 / 209 | 58.9 (222 / 377) |
| Claroline | 24.9 | 18.0 | 10.4 | 28.6 (59 / 206) | 333 / 539 | 63.0 (443 / 703) |
| Joomla | 23.1 | 17.7 | 11.8 | 22.9 (22 / 96) | 245 / 341 | 55.6 (314 / 565) |
| Kanboard | 31.7 | 32.9 | 31.9 | 35.4 (28 / 79) | 141 / 220 | 49.2 (220 / 447) |
| MantisBT | 21.6 | 19.1 | 13.4 | 27.3 (24 / 88) | 229 / 319 | 49.2 (294 / 598) |
| MediaWiki | 22.2 | 13.0 | 6.8 | 22.3 (60 / 269) | 419 / 704 | 63.0 (306 / 486) |
| PrestaShop | 14.4 | 9.8 | 6.4 | 15.7 (25 / 159) | 248 / 407 | 64.1 (328 / 512) |

The Claroline rows replace the November ones (39.2 / 33.5 / 26.6 %), which were
measured with four mutants sharing one database (see "Problems found while running
the study" below).

Findings, against the thesis's claims:

- **The scores are about half the thesis's.** The thesis reports 55.8–65.1 % for every
  app (and its average row, 60.0 %, has exactly 60 % kills on 600 executed). We measure
  24–39 % at PWE-4 and 11–37 % at PWE-16. Its "similar scores across applications"
  (Sec. 5.5) are not replicated either: at PWE-16 our scores range from 11 to 37 %.
- **Layer ordering.** The thesis reports network > DOM > test script. On every app the
  test-script layer scores highest (49–64 %). Network is above DOM at PWE-4 on six
  apps, but the margin is small (0–6 points) and most network mutants are skipped.
  The ordering is not replicated.
- **PWE limit.** The score falls as the limit grows, because the added mutants target
  lower-ranked elements that the tests rarely reach or check. Kill rate of the DOM
  mutants each level adds:

  | App | Added at PWE-8 | Added at PWE-16 |
  |---|---|---|
  | Bludit | 12.1 (70 / 580) | 0.7 (8 / 1,157) |
  | Claroline | 8.7 (119 / 1,361) | 1.7 (48 / 2,811) |
  | Joomla | 9.9 (108 / 1,095) | 2.6 (45 / 1,745) |
  | Kanboard | 36.5 (73 / 200) | 25.6 (33 / 129) |
  | MantisBT | 14.5 (83 / 571) | 1.2 (9 / 761) |
  | MediaWiki | 3.6 (51 / 1,422) | 0.2 (5 / 2,758) |
  | PrestaShop | 3.1 (40 / 1,292) | 2.0 (50 / 2,472) |

  Kanboard is the exception: its pages are small, so higher levels add few mutants
  and those are still on elements the tests use. Elsewhere PWE-16 roughly doubles the
  cost for almost no kills. A score is only meaningful together with its PWE level.
- **Skips.** 60–72 % of network mutants are skipped. All seven apps render their pages
  on the server, so the payload operators (field drop, rename, add, type change,
  invalid enum) seldom find JSON to change. The network layer can do less on
  server-rendered apps than on apps backed by a JSON API.

DOM families shared with MAEWU, at PWE-4 (the top-ranked elements, closest to MAEWU's
manually chosen mutation targets). MAEWU's score is killed / non-equivalent; ours is
killed / executed without equivalence analysis, so ours is a lower bound.

| Family | MAEWU | MediaWiki | Claroline |
|---|---|---|---|
| AAM | 0.0 (0 / 4) | 4.4 (2 / 45) | 16.3 (8 / 49) |
| AMM | 41.7 (5 / 12) | 28.8 (17 / 59) | 36.8 (35 / 95) |
| CDM | 17.6 (3 / 17) | 26.6 (62 / 233) | 46.2 (96 / 208) |
| EHDM | 0.0 (0 / 2) | 3.4 (3 / 87) | 3.4 (4 / 118) |
| SVM | 22.9 (8 / 35) | 36.6 (134 / 366) | 45.5 (222 / 488) |
| TIM | 3.3 (1 / 30) | 5.1 (12 / 234) | 2.6 (7 / 265) |
| All DOM | 20.1 (56 / 278) | 22.2 (326 / 1,467) | 24.9 (454 / 1,821) |

The overall DOM scores of both apps match MAEWU's, and so does the ranking of the
families: content and visibility changes are caught, event-handler removal and tree
insertion almost never. MAEWU pools six apps, so a per-app comparison is not possible
from its paper.

### Discrimination experiment: does the score rank suites of known quality?

The thesis never checks that its mutation score measures suite quality. We test it
directly. `scripts/make-suite-variants.js` (seed 42) builds four weaker versions of
each app's suite:

| Version | Change |
|---|---|
| `asserts-50` | half of the assertions removed (replaced by a comment) |
| `asserts-100` | all assertions removed |
| `tests-50` | half of the tests skipped (`test.skip`) |
| `asserts-50-tests-50` | both, with the same choices as above |

Their quality order is known by construction: full > asserts-50 > asserts-100,
full > tests-50 > asserts-50-tests-50, and asserts-50 > asserts-50-tests-50, giving
seven ordered pairs. Each version runs all PWE-4 mutants with the full suite's trace,
after passing 2 clean runs in a row on the unmutated app. The comparison set is
the DOM + network mutants the full suite executed. Test-script mutants are left out
because each version has its own. Pairs are compared with McNemar's exact test on the
mutants killed by only one of the two. Reports: `experiments/results/<app>-variants/discrimination.md`
(`scripts/analyze-discrimination.js`).

DOM + network score (%) per version:

| App | full | asserts-50 | asserts-100 | tests-50 | asserts-50-tests-50 | Ordered pairs | Significant (p < 0.05) |
|---|---|---|---|---|---|---|---|
| Bludit | 25.8 | 22.9 | 21.3 | 12.3 | 11.7 | 7 / 7 | 6 |
| Claroline | 25.3 | 24.4 | 22.5 | 14.9 | 14.5 | 7 / 7 | 7 |
| Joomla | 23.1 | 20.3 | 19.4 | 13.9 | 13.7 | 7 / 7 | 6 |
| Kanboard | 32.1 | 31.3 | 29.9 | 18.2 | 17.8 | 7 / 7 | 4 |
| MantisBT | 22.0 | 21.6 | 20.3 | 15.8 | 15.5 | 7 / 7 | 5 |
| MediaWiki | 22.2 | 21.0 | 18.8 | 12.9 | 12.6 | 7 / 7 | 7 |
| PrestaShop | 14.5 | 12.9 | 12.1 | 8.9 | 8.2 | 7 / 7 | 7 |

- **The score ranks every ordered pair correctly** on all seven apps (49 / 49).
  42 of the 49 differences are significant. The non-significant ones are the
  pairs with the smallest change, where only a few mutants differ: full vs
  asserts-50 (Kanboard, MantisBT), asserts-50 vs asserts-100 (Kanboard), and
  tests-50 vs asserts-50-tests-50 (Bludit, Kanboard, MantisBT, Joomla).
- **Mutants killed only by the weaker version are rare.** Per pair, Claroline has
  none, MediaWiki at most 1, MantisBT 3, Bludit 3, PrestaShop 6 and Kanboard 8, against
  tens to hundreds killed only by the stronger version. Joomla is the exception, in
  two pairs that differ by a few assertions: asserts-50 vs asserts-100 (29 vs 14,
  still significant, p = 0.032) and tests-50 vs asserts-50-tests-50 (16 vs 13,
  p = 0.711). There flaky tests are of the same order as the weakening.
- **Skipping tests costs far more than removing assertions.** tests-50 loses 6–14
  points; asserts-100, with every assertion gone, only 2–5. Most kills do not come
  from assertions: a mutated page makes a later action fail (a locator times out, a
  click hits the wrong element), so Playwright's actionability checks act as implicit
  assertions. Removing explicit assertions mostly loses kills on the last steps of a
  test, after which no action follows.

### Coverage baseline: does JavaScript coverage rank the same suites?

The usual cheap alternative to mutation testing is code coverage. These apps are
server-rendered PHP, so server code coverage is out of reach of a browser-side tool
(see the next section for PHP coverage); `mlmt coverage` measures the client-side JavaScript the suite executes (Chromium
block coverage over CDP, every page of the context, merged per script). Each version
ran 5 times. Coverage "separates" a pair when the stronger version's minimum is
above the weaker version's maximum. Reports: `experiments/results/<app>-variants/coverage.md`
(`scripts/analyze-coverage.js`).

| App | Byte coverage, full (%) | Pairs separated (bytes) | Pairs separated (functions) | Pairs ranked by the mutation score |
|---|---|---|---|---|
| Bludit | 40.4 | 2 / 7 | 0 / 7 | 7 / 7 |
| Claroline | 43.3 | 3 / 7 | 3 / 7 | 7 / 7 |
| Joomla | 45.3 | 3 / 7 | 3 / 7 | 7 / 7 |
| Kanboard | 32.8 | 4 / 7 | 3 / 7 | 7 / 7 |
| MantisBT | 53.2 | 0 / 7 | 0 / 7 | 7 / 7 |
| MediaWiki | 38.1 | 4 / 7 | 4 / 7 | 7 / 7 |
| PrestaShop | 20.5 | 3 / 7 | 3 / 7 | 7 / 7 |

Coverage separates 19 of the 49 pairs (bytes; 16 by functions), against 49 for the
mutation score. It does not react to removed assertions (on MantisBT asserts-50
and asserts-100 even cover slightly more than the full suite), and on Bludit and
MantisBT not even to half of the tests being skipped, because the remaining tests load
the same scripts. Where it does separate pairs, the gaps follow the tests that were
skipped. On MediaWiki coverage varies a lot between runs (full: 36.4–41.8 %), because
assertions also wait for lazily loaded JavaScript; without them the test moves on
before the scripts run. This is the main argument for the mutation score in this study:
on suites whose quality order is known, it ranks them correctly, and coverage mostly
does not.

### Coverage baseline: server-side PHP coverage

To check that the result is not an artefact of measuring only the browser side, we also
measured PHP coverage with Xdebug, following crawlbench's recipe
(`experiments/chains/php-coverage/`). `inject.sh` adds an `auto_prepend_file` recorder
(`mlmt_prepend.php`) to the running app containers. While a marker file exists, it writes
the coverage of every request to its own JSON file. `php-cov.sh` runs each version
5 times over the 4 pool slots (MediaWiki on its single instance), and `merge-compact.py`
merges each run. The denominator is the union, over all runs of all versions of the app,
of the executable lines of every loaded file, without vendor, cache and compiled-template
directories. Xdebug: 2.5.5 (Claroline, PHP 5.5), 3.1.6 (Bludit, Kanboard, PrestaShop,
MantisBT), 3.2.2 (MediaWiki), and the 3.2.0 that the Joomla image already ships. Each was
built against the app image (`build-xdebug.sh`). Branch coverage (Xdebug branch check) is
recorded only for Kanboard and MantisBT. Elsewhere it made requests about 7 times slower
(Bludit: 20 → 150 ms), and timing-sensitive tests failed (8 of 25 on Bludit). Reports:
`experiments/results/php-coverage/<app>/php-coverage.md` (`analyze-php-coverage.py`).

| App | Line coverage, full (%) | Requests per run, full / asserts-100 | Pairs separated (lines) | Pairs separated (branches) |
|---|---|---|---|---|
| Bludit | 50.5 | 190 / 190 | 3 / 7 | – |
| Claroline | 47.2 | 1,305 / 1,305 | 3 / 7 | – |
| Joomla | 55.1 | 450 / 450 | 3 / 7 | – |
| Kanboard | 50.4 | 234 / 222 | 6 / 7 | 6 / 7 |
| MantisBT | 49.5 | 759 / 759 | 3 / 7 | 3 / 7 |
| MediaWiki | 42.9 | 973 / 945 | 6 / 7 | – |
| PrestaShop | 32.8 | 1,124 / 1,045 | 6 / 7 | – |

PHP line coverage separates 30 of the 49 pairs. It separates all 21 pairs in which the
weaker version skips tests. Of the 28 pairs that differ only in assertions, it separates
9; the mutation score orders all 28, 21 of them significantly. Those 9 are on Kanboard,
MediaWiki and PrestaShop, the three apps where removing assertions also removes requests:
a Playwright assertion retries until the page is in the expected state, and without it the
test moves on, or ends, before some requests are sent. On the other four apps, full,
asserts-50 and asserts-100 send the same requests and cover the same lines to within
0.01 points (Bludit 50.52 % for all three, at scores of 25.8 / 22.9 / 21.3 %). Branch
coverage separates the same pairs as line coverage. Server-side coverage therefore does
not measure the oracle either; it reacts to assertions only through their waiting.

Notes: under recording, PrestaShop's `register employee` test failed in 2–3 of 5 runs
per version, and MediaWiki's asserts-50 and asserts-100 had a few failures. These runs are
kept. On Joomla, slot 3's database was unreachable in the first attempt (every test
failed), so its 6 runs were redone on slots 0–2.

### Flakiness of the unmutated suites

`experiments/chains/flaky.sh` ran every suite version 20 times without mutation: 5 runs on each of the
4 pool slots at the same time, one worker each, no retries, the same setup as the mutation runs.
Report: `experiments/results/flakiness/flakiness.md`.

| App | Failed test executions | Worst version |
|---|---|---|
| Bludit, MantisBT, MediaWiki | 0 in every version | |
| Kanboard | at most 0.17 % | |
| PrestaShop | at most 0.63 % | |
| Joomla | at most 0.43 % | asserts-50: 3 of 20 runs had a failure |
| Claroline | at most 0.75 % | asserts-50: 4 of 20 runs had a failure |

The first Joomla attempt showed a 50 % failure rate. That was not flakiness. Slots 1 and 3 had corrupt
InnoDB redo logs, so MySQL did not start, and every test failed on its first `docker exec mysql`.
The first PHP coverage attempt failed on slot 3 for the same reason. After the containers were
recreated (`setup.sh --reset 4`), those 50 runs were redone.

Load matters. With load around 20 (other jobs on the machine), Kanboard's unmutated seed-1 suites
failed 1 to 4 tests per run. Those runs took 35–44 s against 10–12 s, and every test restores its
own database, so the failures were timeouts. The same suites passed at normal load.

### Problems found while running the study

These are about running the suites, not about the operators. Each one changed results
and is fixed in the subjects.

- **Concurrent mutants must not share an app instance.** MultilayerMT runs `workers`
  mutants at once and gives each pool slot `MLMT_SLOT`. The other subjects start one
  instance per slot, but Claroline had one container, so four mutant runs shared one
  database. Users and courses created by one run made another's unmutated tests fail.
  Once a database restore was added before each run (next item), one run could even
  wipe the tables under another (`Table 'claroline.cl_user' doesn't exist`).
  As a result, asserts-50 scored 35.5 %, above the full suite. All earlier Claroline
  numbers, including the November full study, were measured this way.
  `experiments/subjects/claroline/docker/setup.sh` now starts one instance per slot
  (ports 3000 + slot). Each instance's `rootWeb` is set to its own URL, and
  `pageKeyNormalize` maps ports 3000–3009 to 3000 so that mutants still match the
  trace. Effect on Claroline's full suite: 39.2 / 33.5 / 26.6 % → 35.0 / 26.3 / 16.3 %
  (PWE-4/8/16). Old runs are kept in `experiments/results/claroline/runs-shared-db/`.
- **Interrupted tests leak data.** With `stopOnFirstFailure` Playwright stops the run
  at the first failing test (`--max-failures=1`) and skips the cleanup of the tests
  still running. On Claroline the leftover users pushed new ones off the first page
  of the user list (AddMultipleUsers) and leftover password-protected courses came
  first in the course search (EnrolUser). Claroline's `global-setup.ts` now restores a
  pristine database dump (`docker/snapshot/claroline.sql`) before every run. This is
  what BEWT does: it restarts each run from the same database.
- **Some assertions synchronise the test.** In Joomla tests 17–19, an
  `await expect(async () => {...}).toPass()` block waits for a modal to be ready.
  The variant generator removed these blocks as assertions, and the unmutated
  asserts-50 and asserts-100 suites then failed their gates. They are restored in those
  suites and recorded in `variants.json` (`kept`, `note`). `--keep file:line` protects
  such statements when generating variants.
- **A killed Claroline container leaves a stale `apache2.pid`**, after which Apache
  refuses to start ("httpd already running"). `setup.sh` removes it if the app does not
  answer, and containers are stopped with a 60 s timeout.
