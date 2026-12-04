#!/usr/bin/env node
// Print external-JS coverage of coverage.json files: node scripts/coverage-summary.js a.json b.json ...
const fs = require('fs');
const ext = (s) => /\.m?js$/.test(s.url.split(/[?#]/)[0]);
for (const f of process.argv.slice(2)) {
  const c = JSON.parse(fs.readFileSync(f, 'utf8'));
  const xs = c.scripts.filter(ext);
  const cov = xs.reduce((n, s) => n + s.covered.reduce((m, [a, b]) => m + b - a, 0), 0);
  const tot = xs.reduce((n, s) => n + s.length, 0);
  const fn = xs.reduce((n, s) => n + s.functions.length, 0);
  const fnt = xs.reduce((n, s) => n + s.functionCount, 0);
  console.log(`${f}: ${xs.length} external scripts, bytes ${cov}/${tot} (${(100 * cov / tot).toFixed(2)} %), functions ${fn}/${fnt}`);
}
