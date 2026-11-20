# Study plan (from 2026-11-20)

Runbook for the next steps of the BEWT replication and the first effectiveness
experiment. Written so that it can be executed without supervision; decisions
that are the user's are marked **ASK**.

## 0. Wrap-up of the current queue (Fri 2026-11-20)

The Claroline PWE-8 and PWE-16 runs (incremental, `--resume`) end in the
afternoon. When the last run exits, in this order:

1. Re-aggregate all results into the dashboard
   (<https://claude.ai/artifact/HKjYLbjww1362UbHQoPLqU>, dataset `outcomes`, data from
   `node scripts/dashboard-data.js experiments/results outcomes.json`)
   and update its "updated" date.
2. `node scripts/analyze-study.js experiments/results/claroline/full-pwe{4,8,16}.json -o experiments/results/claroline/study-analysis.md`;
   add the Claroline results and the MAEWU comparison to `docs/RECONSTRUCTION.md`.
3. Stop the subject containers (`docker stop mlmt-claroline mlmt-mediawiki-mediawiki-1 mlmt-mediawiki-database-1`;
   stop, do not remove: data and images are reused next week).
4. Tell the crawlbench session that the machine is free. It runs until
   Monday at the latest; no heavy runs here until it reports that it is done.
5. **ASK** before committing the result reports.

## 1. MantisBT (BEWT `mantisbt/explicit_wait`)

Why first: MantisBT is also a MAEWU subject, giving a second per-operator
comparison with MAEWU Table VIII.

1. Port as for Claroline (`experiments/subjects/claroline/` is the template):
   Docker setup from BEWT's image, one spec per Java test class in `TestSuite`
   order, page-object steps inline in the specs, a `setup` fixture that creates
   and deletes each test's data so that tests are independent, deviations
   table in the subject README.
2. Gate: the suite passes 3 times in a row with Playwright, and the
   MultilayerMT baseline passes.
3. `mantisbt.mlmt.json`: choose `pageKeyQuery`/`pageKeyNormalize`/
   `network.endpointQuery` from the trace (as for Claroline), operator set
   `thesis`, 4 workers.
4. Runs: trace, PWE-8 full, PWE-16 incremental, PWE-4 report
   (`--reuse-trace --resume`; never re-trace after PWE-8 started).
5. Analysis script, dashboard update, `docs/RECONSTRUCTION.md`.

Budget: about one day to port, 12–20 h of runs.

## 2. Discrimination experiment (effectiveness of the tool)

Question: does the multilayer mutation score rank test suites of known,
different quality correctly, and better than a DOM-only score?

Subject: MediaWiki, PWE-4 (3,029 mutants, about 4 h per suite version).

Suite versions, each a copy of `subjects/mediawiki` under
`experiments/subjects/mediawiki-variants/<name>/` with its own
`<name>.mlmt.json` and **its own `outputDir`** (results are reused by mutant
content, so versions must never share a results folder):

| Version | Construction | Expected quality |
|---|---|---|
| `full` | the ported suite (existing PWE-4 results) | highest |
| `asserts-50` | remove 50 % of the assertions (`expect(...)`), fixed seed | lower |
| `asserts-100` | remove all assertions; actions only | much lower |
| `tests-50` | drop half of the tests, fixed seed | lower |
| `asserts-50-tests-50` | both | lowest but one |

Removed assertions are nested (the 100 % set contains the 50 % set), so the
true order is known by construction.

Measures per version: overall, DOM, network and test-script scores with
Wilson intervals. The test-script layer mutates the suite itself, so it is
reported separately and left out of the comparison of DOM + network.
Analysis: Kendall τ between score and construction order, per layer and for
DOM-only; pairwise significance of adjacent versions (two-proportion test on
the shared mutants that run in both).

Optional, if time allows: Chromium JS coverage per version
(`page.coverage`) as the coverage baseline.

## 3. Kanboard

Port and run as in step 1. Joomla and PrestaShop are large and slow; they
come last, if at all (**ASK**). Bludit after Kanboard.

## Rules

- Machine: ours once the crawlbench session reports that it is done (Monday
  2026-11-23 if stopped after pass 2, else Tue/Wed). Heavy runs can go day
  and night; one mutation run at a time.
- Disk: check `df -h /` before each run; results take about 0.4 GB per app.
  Docker images and build cache that are not this project's are not ours to
  remove.
- Git: no commits or pushes without the user's OK; leave work uncommitted
  and summarize it.
