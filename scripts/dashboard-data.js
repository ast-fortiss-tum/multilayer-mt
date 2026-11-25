#!/usr/bin/env node
// Usage: node scripts/dashboard-data.js experiments/results out.json
// Aggregates MultilayerMT mutant outcomes per app and PWE level into rows for the dashboard.
// Mutants of each level come from mutants-pwe<N>.json; outcomes from runs/*/result.json,
// matched by mutant content (descriptor minus id), as --resume does. No result yet = PENDING.
const fs = require('fs'), path = require('path');
const root = process.argv[2], out = process.argv[3];
const key = (m) => JSON.stringify({ ...m, id: undefined });
const rows = new Map();
const NAMES = { mediawiki: 'MediaWiki', claroline: 'Claroline', mantisbt: 'MantisBT' };
for (const app of Object.keys(NAMES)) {
  const dir = path.join(root, app);
  const res = new Map();
  for (const d of fs.readdirSync(path.join(dir, 'runs'))) {
    const f = path.join(dir, 'runs', d, 'result.json');
    if (!fs.existsSync(f)) continue;
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    res.set(key(r.mutant), r);
  }
  // Mutants skipped without a run (e.g. no test reaches the target) are only in the
  // final report or, while a run is in progress, in its log.
  for (const n of [4, 8, 16]) {
    const rep = path.join(dir, `full-pwe${n}.json`);
    if (fs.existsSync(rep)) for (const r of JSON.parse(fs.readFileSync(rep, 'utf8')).results) if (!res.has(key(r.mutant))) res.set(key(r.mutant), r);
    const log = path.join(dir, `full-pwe${n}.log`), mf = path.join(dir, `mutants-pwe${n}.json`);
    if (fs.existsSync(log) && fs.existsSync(mf)) {
      const byId = new Map(JSON.parse(fs.readFileSync(mf, 'utf8')).map((m) => [m.id, m]));
      for (const [, id, status] of fs.readFileSync(log, 'utf8').matchAll(/\] ([DNT]\d+) \S+ +(KILLED|SURVIVED|SKIPPED|TIMEOUT|ERROR)/g)) {
        const m = byId.get(id);
        if (m && !res.has(key(m))) res.set(key(m), { status });
      }
    }
  }
  for (const n of [4, 8, 16]) {
    const f = path.join(dir, `mutants-pwe${n}.json`);
    if (!fs.existsSync(f)) continue;
    for (const m of JSON.parse(fs.readFileSync(f, 'utf8'))) {
      const r = res.get(key(m));
      const status = r ? r.status : 'PENDING';
      const tag = m.layer === 'dom' ? ((m.target.description || '').match(/^<(\w+)>/) || [, 'page'])[1] : '';
      const gap = r && r.status === 'SURVIVED' ? r.gapCategory || '' : '';
      const k = [NAMES[app], n, m.layer, m.operator.split('.')[0], m.operator, tag, status, gap].join('\t');
      rows.set(k, (rows.get(k) || 0) + 1);
    }
  }
}
const data = [...rows].map(([k, count]) => {
  const [app, pwe, layer, family, operator, element, status, gap] = k.split('\t');
  return { app, pwe: +pwe, layer, family, operator, element, status, gap, count };
});
fs.writeFileSync(out, '[\n' + data.map((d) => JSON.stringify(d)).join(',\n') + '\n]\n');
console.log(data.length, 'rows', fs.statSync(out).size, 'bytes');
