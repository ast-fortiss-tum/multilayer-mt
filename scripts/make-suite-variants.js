#!/usr/bin/env node
/**
 * Build weakened versions of a subject's test suite for the discrimination
 * experiment (experiments/PLAN.md, step 2): suites of known, decreasing
 * quality, to check whether the mutation score ranks them correctly.
 *
 *   node scripts/make-suite-variants.js experiments/subjects/mediawiki experiments/subjects/mediawiki-variants [--seed 42]
 *
 * Variants (directories under the output folder, each with tests/ and the
 * subject's playwright.config.ts):
 *   full                 the suite unchanged
 *   asserts-50           half of the assertions removed (seeded random choice)
 *   asserts-100          all assertions removed (a superset of asserts-50's)
 *   tests-50             half of the tests skipped (`test.skip`, seeded random choice)
 *   asserts-50-tests-50  both (same assertions and tests as above)
 *
 * An assertion is a statement of a spec file whose expression is a call chain
 * rooted at `expect` (`await expect(x).toHaveText(y)`, `expect.soft(...)`, ...).
 * It is replaced by a comment, so line numbers stay the same. Dropped tests are
 * skipped rather than deleted, so that MultilayerMT's covering-test lists (from
 * the full suite's trace) stay valid. Support files are not changed.
 * `--keep file:line` (repeatable) protects an assertion that also synchronises
 * the test (e.g. waits for a dialog to close before the next click): removing
 * it would make the test fail without any mutation, so it is never removed.
 * The choices are written to <out>/variants.json.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(xs, rand) {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function rootIdentifier(e) {
  while (true) {
    if (ts.isAwaitExpression(e) || ts.isParenthesizedExpression(e)) e = e.expression;
    else if (ts.isCallExpression(e) || ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e)) e = e.expression;
    else break;
  }
  return ts.isIdentifier(e) ? e.text : null;
}

/** Assertion statements of a source file: [{start, end, line, text}]. */
function assertions(file, src) {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const out = [];
  const visit = (n) => {
    if (ts.isExpressionStatement(n) && rootIdentifier(n.expression) === 'expect') {
      const start = n.getStart(sf);
      out.push({ start, end: n.getEnd(), line: sf.getLineAndCharacterOfPosition(start).line + 1, text: n.getText(sf) });
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

/** Top-level `test(` calls of a source file (positions of the `test` identifier). */
function tests(file, src) {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const out = [];
  for (const st of sf.statements) {
    if (ts.isExpressionStatement(st) && ts.isCallExpression(st.expression) && ts.isIdentifier(st.expression.expression) && st.expression.expression.text === 'test') {
      const t = st.expression.expression;
      const title = st.expression.arguments[0] && ts.isStringLiteralLike(st.expression.arguments[0]) ? st.expression.arguments[0].text : '?';
      out.push({ pos: t.getStart(sf), title });
    }
  }
  return out;
}

function main(argv) {
  const args = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--seed' && argv[i - 1] !== '--keep');
  const seedIx = argv.indexOf('--seed');
  const seed = seedIx >= 0 ? Number(argv[seedIx + 1]) : 42;
  const keep = new Set(argv.flatMap((a, i) => (argv[i - 1] === '--keep' ? [a] : [])));
  const [subject, out] = args;
  if (!subject || !out) {
    console.error('usage: node scripts/make-suite-variants.js <subject dir> <out dir> [--seed n]');
    process.exit(2);
  }
  const testDir = path.join(subject, 'tests');
  const specs = fs.readdirSync(testDir).filter((f) => f.endsWith('.spec.ts')).sort();
  const sources = Object.fromEntries(specs.map((f) => [f, fs.readFileSync(path.join(testDir, f), 'utf8')]));

  const found = specs.flatMap((f) => assertions(f, sources[f]).map((a) => ({ file: f, ...a })));
  const allAsserts = found.filter((a) => !keep.has(`${a.file}:${a.line}`));
  const kept = found.filter((a) => keep.has(`${a.file}:${a.line}`)).map((a) => `${a.file}:${a.line}`);
  const unknown = [...keep].filter((k) => !kept.includes(k));
  if (unknown.length) {
    console.error(`--keep: no assertion at ${unknown.join(', ')}`);
    process.exit(2);
  }
  const allTests = specs.flatMap((f) => tests(f, sources[f]).map((t) => ({ file: f, ...t })));
  const aOrder = shuffle(allAsserts, mulberry32(seed));
  const tOrder = shuffle(allTests, mulberry32(seed + 1));
  const asserts50 = new Set(aOrder.slice(0, Math.round(allAsserts.length / 2)));
  const tests50 = new Set(tOrder.slice(0, Math.round(allTests.length / 2)));

  const variants = {
    full: { asserts: new Set(), tests: new Set() },
    'asserts-50': { asserts: asserts50, tests: new Set() },
    'asserts-100': { asserts: new Set(allAsserts), tests: new Set() },
    'tests-50': { asserts: new Set(), tests: tests50 },
    'asserts-50-tests-50': { asserts: asserts50, tests: tests50 },
  };

  const copyDir = (from, to) => {
    fs.mkdirSync(to, { recursive: true });
    for (const e of fs.readdirSync(from, { withFileTypes: true })) {
      if (e.isDirectory()) copyDir(path.join(from, e.name), path.join(to, e.name));
      else fs.copyFileSync(path.join(from, e.name), path.join(to, e.name));
    }
  };

  const summary = { subject, seed, assertions: found.length, kept, removable: allAsserts.length, tests: allTests.length, variants: {} };
  for (const [name, v] of Object.entries(variants)) {
    const dir = path.join(out, name);
    fs.rmSync(dir, { recursive: true, force: true });
    copyDir(testDir, path.join(dir, 'tests'));
    fs.copyFileSync(path.join(subject, 'playwright.config.ts'), path.join(dir, 'playwright.config.ts'));
    for (const f of specs) {
      // edits from the end, so earlier positions stay valid
      const edits = [];
      for (const a of allAsserts) if (a.file === f && v.asserts.has(a)) edits.push({ start: a.start, end: a.end, text: `// [${name}] assertion removed` });
      for (const t of allTests) if (t.file === f && v.tests.has(t)) edits.push({ start: t.pos, end: t.pos + 'test'.length, text: 'test.skip' });
      if (!edits.length) continue;
      let src = sources[f];
      for (const e of edits.sort((a, b) => b.start - a.start)) src = src.slice(0, e.start) + e.text + src.slice(e.end);
      fs.writeFileSync(path.join(dir, 'tests', f), src);
    }
    summary.variants[name] = {
      assertionsRemoved: [...v.asserts].map((a) => `${a.file}:${a.line}`).sort(),
      testsSkipped: [...v.tests].map((t) => `${t.file} (${t.title})`).sort(),
    };
    console.log(`${name}: ${v.asserts.size}/${allAsserts.length} assertions removed, ${v.tests.size}/${allTests.length} tests skipped`);
  }
  fs.writeFileSync(path.join(out, 'variants.json'), JSON.stringify(summary, null, 2) + '\n');
}

main(process.argv.slice(2));
