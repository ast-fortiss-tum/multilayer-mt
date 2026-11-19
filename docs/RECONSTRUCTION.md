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
MAEWU paper (Yandrapally & Mesbah, ICST 2021) in [`maewu.pdf`](maewu.pdf).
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
| SVM (style visibility) | 0.17 | 0.19 (8 / 42, all SVM variants) |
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
