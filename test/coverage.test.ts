import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { coveredRanges, mergeCoverage, reduceEntry, unionRanges } from '../src/runtime/coverage';

test('coveredRanges: inner uncovered block overrides the covered function', () => {
  const entry = {
    url: 'http://x/a.js',
    functions: [
      { functionName: '', ranges: [{ startOffset: 0, endOffset: 100, count: 1 }] },
      { functionName: 'f', ranges: [{ startOffset: 10, endOffset: 50, count: 2 }, { startOffset: 20, endOffset: 30, count: 0 }] },
      { functionName: 'g', ranges: [{ startOffset: 60, endOffset: 80, count: 0 }] },
    ],
  };
  assert.deepEqual(coveredRanges(entry, 100), [[0, 20], [30, 60], [80, 100]]);
});

test('reduceEntry: normalizes the url, keeps called functions, skips non-http scripts', () => {
  const src = 'x'.repeat(40);
  const e = {
    url: 'http://localhost:8381/a.js',
    source: src,
    functions: [
      { functionName: '', ranges: [{ startOffset: 0, endOffset: 40, count: 1 }] },
      { functionName: 'f', ranges: [{ startOffset: 5, endOffset: 15, count: 0 }] },
    ],
  };
  const r = reduceEntry(e, [['localhost:83[0-9][0-9]', 'localhost:8380']])!;
  assert.equal(r.url, 'http://localhost:8380/a.js');
  assert.deepEqual(r.covered, [[0, 5], [15, 40]]);
  assert.deepEqual(r.functions, ['@0']);
  assert.equal(r.functionCount, 2);
  assert.equal(reduceEntry({ ...e, url: 'chrome-extension://x/a.js' }), null);
});

test('unionRanges and mergeCoverage', () => {
  assert.deepEqual(unionRanges([[5, 8], [0, 3], [2, 4], [8, 9]]), [[0, 4], [5, 9]]);
  const s = { url: 'u', hash: 'h', length: 10, functionCount: 2 };
  const m = mergeCoverage([[{ ...s, covered: [[0, 2]], functions: ['a@0'] }], [{ ...s, covered: [[1, 4]], functions: ['b@3'] }, { ...s, hash: 'k', covered: [], functions: [] }]]);
  assert.equal(m.length, 2);
  assert.deepEqual(m[0].covered, [[0, 4]]);
  assert.deepEqual(m[0].functions, ['a@0', 'b@3']);
});
