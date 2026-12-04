#!/usr/bin/env node
/**
 * Coverage baseline of the discrimination experiment (experiments/PLAN.md,
 * step 2, optional part): does client-side JavaScript coverage rank the suite
 * versions as well as the mutation score does?
 *
 *   node scripts/analyze-coverage.js --app Bludit \
 *     full=<report.json>:<coverage-1.json>,<coverage-2.json>,... \
 *     asserts-50=<report.json>:<coverage-1.json>,... ... [-o out.md]
 *
 * `--external <regex>` overrides the test for external scripts (default: the
 * URL path ends in .js; MediaWiki serves its scripts from load.php).
 *
 * Coverage files come from `mlmt coverage` (one unmutated run each; several
 * runs per version measure run-to-run noise). Only external scripts (URL path
 * ending in .js) count: inline scripts embed per-session tokens and differ
 * between runs. Scripts are identified by normalized URL + source hash; the
 * denominator is the union of the scripts seen by any run of any version, so
 * all versions are measured against the same code.
 *
 * Mutation score: DOM + network mutants executed by the full suite, as in
 * scripts/analyze-discrimination.js.
 *
 * A pair (stronger, weaker) is "separated" by coverage when every run of the
 * stronger version covers more than every run of the weaker one.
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
let EXTERNAL = /\.m?js$/;
const isExternal = (s) => EXTERNAL.test(s.url.split(/[?#]/)[0]);
const key = (m) => JSON.stringify({ ...m, id: undefined });
const pct = (x) => (100 * x).toFixed(2);

function main(argv) {
  let out = null;
  let app = '';
  const versions = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '-o') out = argv[++i];
    else if (argv[i] === '--app') app = argv[++i];
    else if (argv[i] === '--external') EXTERNAL = new RegExp(argv[++i]);
    else {
      const [name, rest] = argv[i].split('=');
      const [report, covs] = rest.split(':');
      versions[name] = {
        report: JSON.parse(fs.readFileSync(report, 'utf8')),
        runs: covs.split(',').filter(Boolean).map((f) => JSON.parse(fs.readFileSync(f, 'utf8'))),
      };
    }
  }
  if (!versions.full) {
    console.error('usage: node scripts/analyze-coverage.js [--app name] full=<report.json>:<cov.json>,... <version>=... [-o out.md]');
    process.exit(2);
  }
  const names = Object.keys(versions);

  // denominator: union of external scripts and their functions
  const scripts = new Map();
  for (const n of names) {
    for (const run of versions[n].runs) {
      for (const s of run.scripts.filter(isExternal)) {
        const k = `${s.url}#${s.hash}`;
        const cur = scripts.get(k) || { length: s.length, functions: 0 };
        cur.functions = Math.max(cur.functions, s.functionCount);
        scripts.set(k, cur);
      }
    }
  }
  const totalBytes = [...scripts.values()].reduce((a, s) => a + s.length, 0);
  const totalFns = [...scripts.values()].reduce((a, s) => a + s.functions, 0);
  const measure = (run) => {
    let b = 0, f = 0;
    for (const s of run.scripts.filter(isExternal)) {
      b += s.covered.reduce((m, [x, y]) => m + y - x, 0);
      f += s.functions.length;
    }
    return { bytes: b / totalBytes, fns: f / totalFns, failed: run.failed || 0 };
  };

  // mutation score on the full suite's executed DOM + network mutants
  const E = versions.full.report.results.filter((r) => r.mutant.layer !== 'test' && (r.status === 'KILLED' || r.status === 'SURVIVED'));
  const ms = {};
  for (const n of names) {
    const st = new Map(versions[n].report.results.filter((r) => r.mutant.layer !== 'test').map((r) => [key(r.mutant), r.status]));
    ms[n] = E.filter((r) => st.get(key(r.mutant)) === 'KILLED').length / E.length;
  }

  const stats = {};
  for (const n of names) {
    const xs = versions[n].runs.map(measure);
    const agg = (k) => ({ mean: xs.reduce((a, x) => a + x[k], 0) / xs.length, min: Math.min(...xs.map((x) => x[k])), max: Math.max(...xs.map((x) => x[k])) });
    stats[n] = { bytes: agg('bytes'), fns: agg('fns'), runs: xs.length, failed: xs.reduce((a, x) => a + x.failed, 0) };
  }

  const L = [`# Coverage baseline${app ? ` (${app})` : ''}`, ''];
  L.push(`Client-side JavaScript coverage (Chromium, external scripts: ${scripts.size} scripts, ${totalBytes} bytes, ${totalFns} functions) versus the DOM + network mutation score (${E.length} mutants executed by the full suite). Coverage: mean over runs [min–max].`, '');
  L.push('| Version | Runs | Byte coverage (%) | Function coverage (%) | DOM + network MS (%) |', '|---|---|---|---|---|');
  for (const n of names) {
    const s = stats[n];
    L.push(`| ${n} | ${s.runs}${s.failed ? ` (${s.failed} failed tests)` : ''} | ${pct(s.bytes.mean)} [${pct(s.bytes.min)}–${pct(s.bytes.max)}] | ${pct(s.fns.mean)} [${pct(s.fns.min)}–${pct(s.fns.max)}] | ${pct(ms[n])} |`);
  }
  L.push('', '## Pairs ordered by construction', '', 'Δ = stronger − weaker (percentage points). Coverage separates a pair when the stronger version\'s minimum exceeds the weaker one\'s maximum. Significance of the MS differences: see discrimination.md.', '');
  L.push('| Stronger | Weaker | Δ bytes | bytes separated | Δ functions | functions separated | Δ MS |', '|---|---|---|---|---|---|---|');
  let sepB = 0, sepF = 0, concMs = 0, n = 0;
  for (const [a, b] of ORDER.filter(([a, b]) => versions[a] && versions[b])) {
    n++;
    const sb = stats[a].bytes.min > stats[b].bytes.max, sf = stats[a].fns.min > stats[b].fns.max;
    sepB += sb ? 1 : 0;
    sepF += sf ? 1 : 0;
    concMs += ms[a] > ms[b] ? 1 : 0;
    L.push(`| ${a} | ${b} | ${(100 * (stats[a].bytes.mean - stats[b].bytes.mean)).toFixed(2)} | ${sb ? 'yes' : 'no'} | ${(100 * (stats[a].fns.mean - stats[b].fns.mean)).toFixed(2)} | ${sf ? 'yes' : 'no'} | ${(100 * (ms[a] - ms[b])).toFixed(1)} |`);
  }
  L.push('', `Separated by byte coverage: ${sepB}/${n}; by function coverage: ${sepF}/${n}; MS concordant: ${concMs}/${n}.`, '');
  const md = L.join('\n') + '\n';
  if (out) fs.writeFileSync(out, md);
  process.stdout.write(md);
}

main(process.argv.slice(2));
