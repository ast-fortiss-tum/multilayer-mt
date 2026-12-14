# Worklog (holidays 2026-12-14 to 12-28)

Daily status of the experiments on the shared machine, updated at about 18:00. Newest entry first.

The holiday chain is `experiments/chains/chain-holidays.sh`, with its log in `chain-holidays.out` next to it. It runs:

1. a flakiness check;
2. extra seed 1 of the suite versions (PWE-4, 6 apps; Joomla is excluded);
3. PHP coverage leftovers (none are left);
4. extra seed 2.

## 2026-12-14 (Mon)

- **PHP coverage:** finished for all 7 apps, 25 runs each. Joomla's slot 3 had an unreachable database on the first try, so its 6 runs were redone on slots 0–2.
  - PHP line coverage separates 30 of the 49 pairs, and branch coverage 9 of 14 (recorded on Kanboard and MantisBT only).
  - It separates all 21 pairs where the weaker version skips tests. Of the 28 pairs that differ only in assertions, it separates 9, all where removing assertions also removes requests.
  - Mutation score: 49/49 pairs ordered correctly, 42 significant. JS coverage separates 19 pairs by bytes, 16 by functions.
- **Paper and docs:** the paper and `docs/RECONSTRUCTION.md` are updated with the final Joomla results and the PHP baseline (commits 35aca83, 262cd48). The dashboard is refreshed.
- **Machine:** crawlbench runs its RQ4 mutants with up to 8 lanes until Tue 06:00, then 4 lanes. Load is about 6.
- **Next:** the holiday chain starts on Tue 12-15 at 06:00 with the flakiness check (about 6 h).
