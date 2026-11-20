# Empirical study (thesis Chapter 5)

The study ran MultilayerMT on seven BEWT subjects (Bludit, Claroline, Joomla,
Kanboard, MantisBT, MediaWiki, PrestaShop) with three PWE limits (4, 8, 16),
i.e. 21 runs, with 4 parallel workers.

The thesis's Playwright suites were not published. BEWT itself ships Java +
Selenium suites, which this repository ports to Playwright one subject at a
time under `subjects/<name>/` (deployment scripts, specs, porting notes):

| Subject | Status |
|---|---|
| MediaWiki 1.40.0 | ported (BEWT `explicit_wait`, 28 tests, 28/28 pass) (`subjects/mediawiki/README.md`) |
| Claroline 1.11.10 | ported (BEWT `explicit_wait`, 40 tests, 40/40 pass) (`subjects/claroline/README.md`) |
| Bludit, Joomla, Kanboard, MantisBT, PrestaShop | not yet ported |

To reproduce:

1. Deploy each subject in Docker with seed data and make sure its Playwright
   suite passes (baseline). MultilayerMT drops the `webServer` entry of the
   Playwright config, so the application must already be running (or use the
   `server` option of the MultilayerMT config).
2. Copy `subjects/TEMPLATE.mlmt.json` to `subjects/<name>.mlmt.json` per subject
   and fill in the paths. Use `pageKeyQuery` to choose which query parameters
   identify a page (e.g. `["title", "action"]` for MediaWiki's `index.php`).
3. Build MultilayerMT (`npm ci && npm run build` in the repository root) and run

   ```bash
   experiments/run-study.sh experiments/subjects/*.mlmt.json
   ```

   This produces one JSON+HTML report per run and `results/aggregate.md` with
   the tables of Sec. 5.5 (overall results, per application, per layer, test-gap
   categories, performance/speedup).

## Incremental PWE levels and analysis

On one trace the mutants of PWE-4 are a subset of those of PWE-8, and these of
PWE-16. Run the largest level you need last and reuse the earlier results:

```bash
node dist/src/cli.js run -c experiments/subjects/<app>.mlmt.json --max-pwe 8           # traces, runs all PWE-8 mutants
node dist/src/cli.js run -c experiments/subjects/<app>.mlmt.json --max-pwe 16 --reuse-trace --resume   # only the mutants PWE-16 adds
node dist/src/cli.js run -c experiments/subjects/<app>.mlmt.json --max-pwe 4  --reuse-trace --resume   # no execution, report only
```

Never re-trace between levels: a new trace can select different elements.
`--resume` also continues an interrupted run.

`scripts/analyze-study.js <report.json> ...` puts runs side by side (per layer,
with 95 % Wilson intervals), lists per-operator scores, and compares the DOM
operator families with MAEWU's Table VIII (`mlmt aggregate` gives the thesis's
Tables 5.4–5.8).
