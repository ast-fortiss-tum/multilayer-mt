#!/usr/bin/env node
/**
 * Study analysis beyond `mlmt aggregate` (which reproduces thesis Tables 5.4-5.8):
 * runs side by side (e.g. one app at PWE-4/8/16), per-layer and per-operator
 * scores with 95 % Wilson intervals, and the comparison with MAEWU's
 * per-operator results (Yandrapally & Mesbah, ICST 2021, Table VIII).
 *
 *   node scripts/analyze-study.js experiments/results/mediawiki/full-pwe{4,8,16}.json [-o out.md]
 *
 * Per-operator and MAEWU tables use the last report given (the largest PWE
 * level when listed in increasing order).
 */
'use strict';
const fs = require('fs');
const path = require('path');

/**
 * MAEWU Table VIII. Column order verified against the text (equivalent mutants
 * of AAM, SCM, EHAM, EHDM; severity of SCM; stubbornness of TDM).
 * [mutants, non-equivalent, killed]; score = killed / non-equivalent.
 */
const MAEWU = {
  AAM: ['AttributeAdd', 9, 4, 0],
  ADM: ['AttributeDelete', 10, 10, 2],
  AMM: ['AttributeModify', 13, 12, 5],
  EHAM: ['EventHandlerAdd', 15, 12, 0],
  EHDM: ['EventHandlerDelete', 4, 2, 0],
  EHMM: ['EventHandlerModify', 4, 4, 0],
  SCM: ['StyleColor', 29, 22, 0],
  SPM: ['StylePosition', 26, 26, 7],
  SSM: ['StyleSize', 37, 36, 6],
  SVM: ['StyleVisibility', 37, 35, 8],
  TDM: ['TreeDelete', 27, 27, 13],
  TIM: ['TreeInsert', 30, 30, 1],
  TMM: ['TreeMove', 17, 17, 6],
  CDM: ['ContentDelete', 17, 17, 3],
  CIM: ['ContentInsert', 6, 6, 0],
  CMM: ['ContentModify', 19, 18, 5],
};

function wilson(k, n) {
  if (!n) return null;
  const z = 1.96;
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}
const pct = (x) => (x === null || x === undefined || Number.isNaN(x) ? '–' : (100 * x).toFixed(1));
const ci = (k, n) => {
  const w = wilson(k, n);
  return w ? `${pct(w[0])}–${pct(w[1])}` : '–';
};

function count(results) {
  const c = { gen: results.length, killed: 0, survived: 0, skipped: 0, timeout: 0, error: 0 };
  for (const r of results) {
    if (r.status === 'KILLED') c.killed++;
    else if (r.status === 'SURVIVED') c.survived++;
    else if (r.status === 'SKIPPED') c.skipped++;
    else if (r.status === 'TIMEOUT') c.timeout++;
    else c.error++;
  }
  c.exec = c.killed + c.survived;
  c.ms = c.exec ? c.killed / c.exec : null;
  return c;
}
const groupBy = (xs, f) => xs.reduce((m, x) => ((m[f(x)] ||= []).push(x), m), {});
const family = (op) => op.split('.')[0];

function main(argv) {
  const files = [];
  let out = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '-o') out = argv[++i];
    else files.push(argv[i]);
  }
  if (!files.length) {
    console.error('usage: node scripts/analyze-study.js <report.json> ... [-o out.md]');
    process.exit(2);
  }
  const reports = files.map((f) => ({ file: f, r: JSON.parse(fs.readFileSync(f, 'utf8')) }));
  const L = [];
  const label = ({ r }) => `${r.app} PWE-${r.config.maxPwe}`;

  L.push('# Study analysis', '', `Reports: ${files.map((f) => '`' + path.basename(f) + '`').join(', ')}`, '');
  L.push('## Runs', '', '| Run | Generated | Executed | Skipped | Timeout/Error | Killed | Survived | MS (%) | 95 % CI | Applicability (%) | Wall time (h) |', '|---|---|---|---|---|---|---|---|---|---|---|');
  for (const x of reports) {
    const c = count(x.r.results);
    L.push(`| ${label(x)} | ${c.gen} | ${c.exec} | ${c.skipped} | ${c.timeout + c.error} | ${c.killed} | ${c.survived} | ${pct(c.ms)} | ${ci(c.killed, c.exec)} | ${pct(c.exec / c.gen)} | ${(x.r.wallTimeMs / 3.6e6).toFixed(2)} |`);
  }
  L.push('', 'Wall time of an incremental run (`--resume`) covers only the mutants it executed.', '');

  L.push('## Per layer', '', '| Run | Layer | Generated | Executed | Skipped | Killed | Survived | MS (%) | 95 % CI |', '|---|---|---|---|---|---|---|---|---|');
  for (const x of reports) {
    const by = groupBy(x.r.results, (r) => r.mutant.layer);
    for (const layer of ['dom', 'network', 'test']) {
      const c = count(by[layer] || []);
      L.push(`| ${label(x)} | ${layer} | ${c.gen} | ${c.exec} | ${c.skipped} | ${c.killed} | ${c.survived} | ${pct(c.ms)} | ${ci(c.killed, c.exec)} |`);
    }
  }

  const last = reports[reports.length - 1];
  const res = last.r.results;
  L.push('', `## Per operator (${label(last)})`, '', '| Layer | Operator | Generated | Executed | Skipped | Killed | Survived | MS (%) | 95 % CI |', '|---|---|---|---|---|---|---|---|---|');
  const byOp = groupBy(res, (r) => r.mutant.operator);
  for (const op of Object.keys(byOp).sort((a, b) => byOp[a][0].mutant.layer.localeCompare(byOp[b][0].mutant.layer) || a.localeCompare(b))) {
    const c = count(byOp[op]);
    L.push(`| ${byOp[op][0].mutant.layer} | ${op} | ${c.gen} | ${c.exec} | ${c.skipped} | ${c.killed} | ${c.survived} | ${pct(c.ms)} | ${ci(c.killed, c.exec)} |`);
  }

  L.push('', `## DOM operator families vs MAEWU (${label(last)})`, '');
  L.push('MAEWU score = killed / manually confirmed non-equivalent mutants (6 apps, 300 mutants). Ours = killed / executed, without equivalence analysis, so it is a lower bound of the comparable figure. Families match by abbreviation; their operators are not identical (e.g. MAEWU AAM adds attributes, the thesis AAM family also removes or swaps them).', '');
  L.push('| Family | MAEWU operator | MAEWU killed / non-eq. | MAEWU MS (%) | Ours killed / exec. | Ours MS (%) | 95 % CI |', '|---|---|---|---|---|---|---|');
  const dom = res.filter((r) => r.mutant.layer === 'dom');
  const byFam = groupBy(dom, (r) => family(r.mutant.operator));
  const fams = [...new Set([...Object.keys(MAEWU), ...Object.keys(byFam)])].sort();
  for (const f of fams) {
    const m = MAEWU[f];
    const c = count(byFam[f] || []);
    L.push(`| ${f} | ${m ? m[0] : '–'} | ${m ? `${m[3]} / ${m[2]}` : '–'} | ${m ? pct(m[3] / m[2]) : '–'} | ${c.gen ? `${c.killed} / ${c.exec}` : '–'} | ${c.gen ? pct(c.ms) : '–'} | ${c.gen ? ci(c.killed, c.exec) : '–'} |`);
  }
  const all = count(dom);
  L.push(`| **all DOM** | | 56 / 278 | 20.1 | ${all.killed} / ${all.exec} | ${pct(all.ms)} | ${ci(all.killed, all.exec)} |`);

  L.push('', `## DOM mutants by target element (${label(last)})`, '', '| Element | Executed | Killed | MS (%) |', '|---|---|---|---|');
  const byTag = groupBy(dom.filter((r) => r.status === 'KILLED' || r.status === 'SURVIVED'), (r) => (r.mutant.target.description.match(/^<(\w+)>/) || [, 'page-level'])[1]);
  for (const [t, xs] of Object.entries(byTag).sort((a, b) => b[1].length - a[1].length)) {
    const c = count(xs);
    L.push(`| ${t} | ${c.exec} | ${c.killed} | ${pct(c.ms)} |`);
  }

  const md = L.join('\n') + '\n';
  if (out) fs.writeFileSync(out, md);
  process.stdout.write(md);
}

main(process.argv.slice(2));
