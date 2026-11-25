#!/usr/bin/env node
/**
 * Discrimination experiment (experiments/PLAN.md, step 2): does the mutation
 * score rank suite versions of known quality correctly?
 *
 *   node scripts/analyze-discrimination.js full=<report.json> asserts-50=<report.json> ... [-o out.md]
 *
 * Versions are named as by scripts/make-suite-variants.js. All versions run the
 * same DOM and network mutants (generated from the full suite's trace). The
 * comparison set E is the DOM + network mutants that the full suite executes
 * (KILLED or SURVIVED); a version's score is killed / |E|, so a mutant that a
 * weaker version never reaches (skipped tests: not applied) counts as not
 * killed. Test-script mutants differ between versions (they mutate each
 * version's own code), so that layer is reported separately, as killed /
 * executed of the version's own mutants.
 *
 * Known order by construction (each pair: first is the stronger suite):
 *   full > asserts-50 > asserts-100;  full > tests-50 > asserts-50-tests-50;
 *   full > asserts-50-tests-50;  asserts-50 > asserts-50-tests-50.
 * Pairs are compared on the same mutants with McNemar's exact test.
 */
'use strict';
const fs = require('fs');

const ORDER = [
  ['full', 'asserts-50'],
  ['full', 'asserts-100'],
  ['full', 'tests-50'],
  ['full', 'asserts-50-tests-50'],
  ['asserts-50', 'asserts-100'],
  ['asserts-50', 'asserts-50-tests-50'],
  ['tests-50', 'asserts-50-tests-50'],
];

const key = (m) => JSON.stringify({ ...m, id: undefined });
const pct = (x) => (x === null || Number.isNaN(x) ? '–' : (100 * x).toFixed(1));

function wilson(k, n) {
  if (!n) return null;
  const z = 1.96, p = k / n, d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}
const ci = (k, n) => {
  const w = wilson(k, n);
  return w ? `${pct(w[0])}–${pct(w[1])}` : '–';
};

/** Two-sided exact McNemar p-value for b, c discordant pairs. */
function mcnemar(b, c) {
  const n = b + c;
  if (!n) return 1;
  const k = Math.min(b, c);
  let logC = 0, sum = 0;
  // sum_{i=0..k} C(n,i) / 2^n
  for (let i = 0; i <= k; i++) {
    if (i > 0) logC += Math.log(n - i + 1) - Math.log(i);
    sum += Math.exp(logC - n * Math.LN2);
  }
  return Math.min(1, 2 * sum);
}

function main(argv) {
  let out = null;
  const reports = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '-o') out = argv[++i];
    else {
      const [name, file] = argv[i].split('=');
      reports[name] = JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  }
  if (!reports.full) {
    console.error('usage: node scripts/analyze-discrimination.js full=<report.json> <version>=<report.json> ... [-o out.md]');
    process.exit(2);
  }
  const names = Object.keys(reports);
  const byKey = {};
  for (const n of names) byKey[n] = new Map(reports[n].results.filter((r) => r.mutant.layer !== 'test').map((r) => [key(r.mutant), r.status]));
  const E = reports.full.results.filter((r) => r.mutant.layer !== 'test' && (r.status === 'KILLED' || r.status === 'SURVIVED'));
  const sets = {
    'DOM + network': E,
    DOM: E.filter((r) => r.mutant.layer === 'dom'),
    network: E.filter((r) => r.mutant.layer === 'network'),
  };
  const killed = (n, r) => byKey[n].get(key(r.mutant)) === 'KILLED';
  const missing = names.filter((n) => E.some((r) => !byKey[n].has(key(r.mutant))));

  const L = ['# Discrimination experiment', ''];
  L.push(`Versions: ${names.map((n) => `${n} (${reports[n].app}, PWE-${reports[n].config.maxPwe})`).join('; ')}.`, '');
  L.push(`Comparison set: the ${E.length} DOM + network mutants executed by the full suite (${sets.DOM.length} DOM, ${sets.network.length} network). Score = killed / comparison set.`, '');
  if (missing.length) L.push(`**Warning:** ${missing.join(', ')} lack results for some mutants of the set (counted as not killed).`, '');

  L.push('## Scores', '', `| Version | ${Object.keys(sets).map((s) => `${s} MS (%) | 95 % CI`).join(' | ')} | Test-script MS (%) (own mutants) |`, `|---|${Object.keys(sets).map(() => '---|---').join('|')}|---|`);
  const score = {};
  for (const n of names) {
    score[n] = {};
    const cells = [];
    for (const [s, xs] of Object.entries(sets)) {
      const k = xs.filter((r) => killed(n, r)).length;
      score[n][s] = xs.length ? k / xs.length : null;
      cells.push(`${pct(score[n][s])} (${k}/${xs.length}) | ${ci(k, xs.length)}`);
    }
    const tr = reports[n].results.filter((r) => r.mutant.layer === 'test');
    const tk = tr.filter((r) => r.status === 'KILLED').length;
    const te = tr.filter((r) => r.status === 'KILLED' || r.status === 'SURVIVED').length;
    cells.push(`${pct(te ? tk / te : null)} (${tk}/${te})`);
    L.push(`| ${n} | ${cells.join(' | ')} |`);
  }

  L.push('', '## Pairs ordered by construction', '', 'For each pair (stronger, weaker): score difference, discordant mutants (killed only by the stronger / only by the weaker) and McNemar\'s exact p-value. A pair is concordant when the stronger version scores higher.', '');
  for (const s of Object.keys(sets)) {
    const pairs = ORDER.filter(([a, b]) => reports[a] && reports[b]);
    if (!pairs.length) continue;
    L.push(`### ${s}`, '', '| Stronger | Weaker | Δ MS (pp) | only stronger | only weaker | p | Concordant |', '|---|---|---|---|---|---|---|');
    let conc = 0, sig = 0;
    for (const [a, b] of pairs) {
      let onlyA = 0, onlyB = 0;
      for (const r of sets[s]) {
        const ka = killed(a, r), kb = killed(b, r);
        if (ka && !kb) onlyA++;
        else if (kb && !ka) onlyB++;
      }
      const d = score[a][s] - score[b][s];
      const p = mcnemar(onlyA, onlyB);
      const ok = d > 0;
      conc += ok ? 1 : 0;
      sig += ok && p < 0.05 ? 1 : 0;
      L.push(`| ${a} | ${b} | ${(100 * d).toFixed(1)} | ${onlyA} | ${onlyB} | ${p < 0.001 ? '<0.001' : p.toFixed(3)} | ${ok ? 'yes' : '**no**'} |`);
    }
    L.push('', `Concordant: ${conc}/${pairs.length} pairs (${sig} significant at 0.05).`, '');
  }

  const md = L.join('\n') + '\n';
  if (out) fs.writeFileSync(out, md);
  process.stdout.write(md);
}

main(process.argv.slice(2));
