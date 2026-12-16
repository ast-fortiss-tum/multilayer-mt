# Worklog (holidays 2026-12-14 to 12-28)

Daily status of the experiments on the shared machine, updated at about 18:00. Newest entry first.

The holiday chain is `experiments/chains/chain-holidays.sh`, with its log in `chain-holidays.out` next to it. It runs:

1. a flakiness check;
2. extra seed 1 of the suite versions (PWE-4, 6 apps; Joomla is excluded);
3. PHP coverage leftovers (none are left);
4. extra seed 2.

## 2026-12-16 (Wed)

- **Seed 1 progress:** MediaWiki done (20:10 → 12:57), Claroline started at 12:58 (tests-50 done, asserts-50-tests-50 running).
- **Problem: the MediaWiki seed-1 and seed-2 suites were generated without `--keep 04-create-and-link-page.spec.ts:26`.**
  - That assertion waits until the link inspector closes. Seed 42 keeps it (as for the three Joomla toPass blocks).
  - Seed 1's asserts-100 removed it: test 04 then races the editor, and the run scored 32.1 % against 18.8 % for seed 42, with 248 mutants killed only by the weaker version. The run is invalid; it is kept aside as `mediawiki-variants-s1/asserts-100-nokeep-invalid`.
  - Seed 1's asserts-50 and asserts-50-tests-50 happen to keep line 26, so they are valid. tests-50 removes no assertions.
  - **Fix:** regenerated with the keep (same seeds). Seed 1's asserts-100 is replaced, and it equals seed 42's, because "all assertions except the kept one" does not depend on the seed. All of seed 2's MediaWiki versions are replaced; seed 2 has not started. The seed-1 asserts-100 run is redone in the chain's step 3 (`seed-runner.sh`).
  - The other apps have no kept assertions, so their seeds are not affected; Joomla is not part of the seed runs.
- **Seed 1 so far (DOM + network, pairs ordered by construction):**
  - Bludit 7/7, all significant.
  - MediaWiki 5/5 valid pairs, all significant; full vs asserts-50 is 1.7 points, against 1.2 at seed 42.
  - Kanboard and Claroline: tests-50 only so far, both concordant (p < 0.001).
- **Load:** about 20 at 18:00, from Claroline, crawlbench's last 3 recheck lanes, and whoopsie plus s1-agent (about 1.3 cores). I asked crawlbench not to start new rechecks above load 13.
- **Next:** Claroline (about 12 h), MantisBT, PrestaShop (about 30 h); then step 3 (Kanboard s1 retries, MediaWiki s1 asserts-100) and seed 2. Seed 1 ends about 12-19, seed 2 about 12-24/25.

## 2026-12-15 (Tue), late addendum (22:50)

- **Joomla flakiness redo:** done. Now ≤ 0.43 % failed test executions per version, at most 3 of 20 runs with a failure. Over all apps, ≤ 0.75 % per version. Added to the paper (threats, RQ1) and to `RECONSTRUCTION.md`.
- **Bludit seed 1:** done. 7/7 pairs ordered correctly, all 7 significant. asserts-100 is the same suite in every seed and scored 21.2 % against 21.3 % before (190 vs 191 kills), even though part of the run was at high load.
- **Kanboard gate failures:** these come from load, not leftover state, since every test restores its own database. At load around 20 the failing runs take 35–44 s against 10–12 s. The retry at 18:12 started too early (my queueing mistake) and failed again for the same reason. The 3 versions will be retried by the chain's step 3, when nothing else runs.
- **MediaWiki seed 1:** running since 20:10.

## 2026-12-15 (Tue)

- **Holiday chain:** started at 06:07 as planned.
- **Flakiness check:** ran 06:08–14:17, 20 unmutated runs per suite version on the 4 slots, no retries. Results in `experiments/results/flakiness/flakiness.md`.

  | App | Failed test executions | Notes |
  |---|---|---|
  | Bludit, MantisBT, MediaWiki | 0 | none in any version |
  | Kanboard | ≤ 0.17 % per version | 1 failed test in 20 runs, in 2 versions |
  | PrestaShop | ≤ 0.63 % per version | |
  | Claroline | ≤ 0.75 % per version | at most 4 of 20 runs had a failure |
  | Joomla | invalid | slots 1 and 3 failed every test |

  - Joomla's two slots had corrupt InnoDB redo logs, so MySQL did not start; the first PHP coverage attempt failed on slot 3 for the same reason. The slots 0 and 2 runs are fine (1 failure in 50 runs, a TinyMCE iframe timeout).
  - Fix: recreated the 4 Joomla containers (`setup.sh --reset 4`); MySQL works on all slots. The 50 runs of slots 1 and 3 are being redone (running).
- **Seed 1, Kanboard:**
  - tests-50 done.
  - asserts-50-tests-50, asserts-100 and asserts-50 were skipped as "not clean". This was environmental: right after the tests-50 mutation run, 1–2 tests failed on the unmutated app. asserts-100 is identical across seeds and passes 30/30 after a container restart.
  - New `experiments/chains/seed-runner.sh` restarts the app before each gate. It redoes the 3 skipped versions, queued behind the Joomla redo.
- **Seed 1, Bludit:** tests-50 and asserts-50-tests-50 done; asserts-100 running.
- **Chain change:** the chain's step 3 (`chain-holidays-extra.sh`, read when the chain gets there; PHP coverage is already done) now retries any skipped seed-1 versions, then runs seed 2 with `seed-runner.sh`. The chain's own seed-2 loop will find everything done.
- **Load:** reached about 20 at 18:10, with crawlbench, Bludit seed 1, the Joomla redo and Kanboard all running. I paused the Kanboard redo to keep the load near 12. Crawlbench's main queue ends tonight, and the machine is ours from about 12-16/17.
- **Next:** finish the Joomla flakiness redo and add flakiness to the paper; redo Kanboard seed 1; seed 1 continues with MediaWiki, Claroline, MantisBT and PrestaShop. ETA for seed 1 is about 12-19/20, seed 2 about 12-24.

## 2026-12-14 (Mon)

- **PHP coverage:** finished for all 7 apps, 25 runs each. Joomla's slot 3 had an unreachable database on the first try, so its 6 runs were redone on slots 0–2.
  - PHP line coverage separates 30 of the 49 pairs, and branch coverage 9 of 14 (recorded on Kanboard and MantisBT only).
  - It separates all 21 pairs where the weaker version skips tests. Of the 28 pairs that differ only in assertions, it separates 9, all where removing assertions also removes requests.
  - Mutation score: 49/49 pairs ordered correctly, 42 significant. JS coverage separates 19 pairs by bytes, 16 by functions.
- **Paper and docs:** the paper and `docs/RECONSTRUCTION.md` are updated with the final Joomla results and the PHP baseline (commits 35aca83, 262cd48). The dashboard is refreshed.
- **Machine:** crawlbench runs its RQ4 mutants with up to 8 lanes until Tue 06:00, then 4 lanes. Load is about 6.
- **Next:** the holiday chain starts on Tue 12-15 at 06:00 with the flakiness check (about 6 h).
