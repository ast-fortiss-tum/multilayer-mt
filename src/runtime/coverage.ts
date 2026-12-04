/**
 * Client-side JavaScript coverage of a test (MLMT_MODE=coverage), a baseline
 * to compare the mutation score with: Chromium's precise (block) coverage of
 * every page of the browser context, collected over the DevTools protocol and
 * reduced to covered byte ranges per script.
 *
 * A page closed by the test (`popup.close()`) is collected just before it
 * closes; the test's own page is collected by the `page` fixture before
 * Playwright closes it (see fixture.ts); pages still open at the end of the
 * test are collected when the context is torn down.
 */
import type { BrowserContext, CDPSession, Page } from '@playwright/test';
import { hash32 } from '../util/random';
import { normalizeKey, type KeyNormalizer } from '../util/pageKey';

export interface ScriptCoverage {
  /** script URL, normalized with the page-key rules (ports, tokens) */
  url: string;
  /** hash of the source: a script is identified by url + hash */
  hash: string;
  length: number;
  /** merged covered byte ranges [start, end) */
  covered: Array<[number, number]>;
  /** functions with a non-zero call count: "name@start" */
  functions: string[];
  /** all functions of the script */
  functionCount: number;
}

interface V8Range { startOffset: number; endOffset: number; count: number }
interface V8Entry { url: string; source?: string; functions: Array<{ functionName: string; ranges: V8Range[] }> }

/** Covered byte ranges of a V8 block-coverage entry (inner ranges override outer ones). */
export function coveredRanges(entry: V8Entry, length: number): Array<[number, number]> {
  const ranges = entry.functions.flatMap((f) => f.ranges);
  ranges.sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  const mark = new Uint8Array(length);
  for (const r of ranges) mark.fill(r.count > 0 ? 1 : 0, Math.max(0, r.startOffset), Math.min(length, r.endOffset));
  const out: Array<[number, number]> = [];
  let start = -1;
  for (let i = 0; i <= length; i++) {
    const on = i < length && mark[i] === 1;
    if (on && start < 0) start = i;
    else if (!on && start >= 0) {
      out.push([start, i]);
      start = -1;
    }
  }
  return out;
}

export function reduceEntry(entry: V8Entry, rules?: KeyNormalizer): ScriptCoverage | null {
  if (!/^https?:/.test(entry.url) || entry.source === undefined) return null;
  const length = entry.source.length;
  return {
    url: normalizeKey(entry.url, rules),
    hash: hash32(entry.source).toString(16),
    length,
    covered: coveredRanges(entry, length),
    functions: [...new Set(entry.functions.filter((f) => f.ranges[0] && f.ranges[0].count > 0).map((f) => `${f.functionName}@${f.ranges[0].startOffset}`))],
    functionCount: new Set(entry.functions.map((f) => `${f.functionName}@${f.ranges[0]?.startOffset}`)).size,
  };
}

/** Merge script coverages (same url + hash: union of ranges and functions). */
export function mergeCoverage(lists: ScriptCoverage[][]): ScriptCoverage[] {
  const by = new Map<string, { s: ScriptCoverage; fns: Set<string> }>();
  for (const list of lists) {
    for (const s of list) {
      const k = `${s.url}#${s.hash}`;
      const cur = by.get(k);
      if (!cur) {
        by.set(k, { s: { ...s, covered: s.covered.slice() }, fns: new Set(s.functions) });
        continue;
      }
      cur.s.covered = unionRanges(cur.s.covered.concat(s.covered));
      s.functions.forEach((f) => cur.fns.add(f));
      cur.s.functionCount = Math.max(cur.s.functionCount, s.functionCount);
    }
  }
  return [...by.values()].map(({ s, fns }) => ({ ...s, functions: [...fns].sort() })).sort((a, b) => (a.url + a.hash).localeCompare(b.url + b.hash));
}

export function unionRanges(rs: Array<[number, number]>): Array<[number, number]> {
  const sorted = rs.slice().sort((a, b) => a[0] - b[0]);
  const out: Array<[number, number]> = [];
  for (const [a, b] of sorted) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

export interface CoverageHandle {
  /** resolves once coverage runs on the page (call before the test uses it) */
  ready(page: Page): Promise<void>;
  /** collect one page now (before the page fixture closes it) */
  collect(page: Page): Promise<void>;
  /** collect the pages still open and merge everything */
  stop(): Promise<ScriptCoverage[]>;
}

export async function attachCoverage(context: BrowserContext, rules?: KeyNormalizer): Promise<CoverageHandle> {
  // Raw CDP instead of page.coverage: V8 drops the coverage of a document's
  // scripts when the page navigates away, so the counters are taken (and
  // reset) before every main-frame navigation, at every load, and at the end.
  const collected: ScriptCoverage[][] = [];
  const active = new Map<Page, { take(): Promise<void> }>();
  const debug = (msg: string, e: unknown) => {
    if (process.env.MLMT_DEBUG) console.error(`[mlmt] coverage ${msg}`, e);
  };
  const collect = async (page: Page) => {
    const h = active.get(page);
    if (!h) return;
    active.delete(page);
    await h.take();
  };
  const start = async (page: Page) => {
    if (active.has(page)) return;
    let session: CDPSession;
    try {
      session = await context.newCDPSession(page);
    } catch (e) {
      debug('session failed', e);
      return;
    }
    const urls = new Map<string, string>();
    const sources = new Map<string, Promise<string | undefined>>();
    session.on('Debugger.scriptParsed', (e: { scriptId: string; url: string }) => {
      if (!/^https?:/.test(e.url)) return;
      urls.set(e.scriptId, e.url);
      // fetch the source while the script is alive
      sources.set(e.scriptId, session.send('Debugger.getScriptSource', { scriptId: e.scriptId }).then((r: { scriptSource: string }) => r.scriptSource, () => undefined));
    });
    let chain = Promise.resolve();
    const take = () => {
      chain = chain.then(async () => {
        try {
          const { result } = (await session.send('Profiler.takePreciseCoverage')) as { result: Array<{ scriptId: string; url: string; functions: V8Entry['functions'] }> };
          const out: ScriptCoverage[] = [];
          for (const r of result) {
            const url = urls.get(r.scriptId) || r.url;
            if (!/^https?:/.test(url)) continue;
            const source = await sources.get(r.scriptId);
            const sc = reduceEntry({ url, source, functions: r.functions }, rules);
            if (sc) out.push(sc);
          }
          collected.push(out);
        } catch (e) {
          debug('take failed', e);
        }
      });
      return chain;
    };
    active.set(page, { take });
    const close = page.close.bind(page);
    page.close = async (opts?: Parameters<Page['close']>[0]) => {
      await collect(page);
      return close(opts);
    };
    page.on('request', (r) => {
      if (r.isNavigationRequest() && r.frame() === page.mainFrame()) void take();
    });
    page.on('load', () => void take());
    try {
      await session.send('Profiler.enable');
      await session.send('Debugger.enable');
      await session.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
    } catch (e) {
      debug('start failed', e);
      active.delete(page);
    }
  };
  const started = new Map<Page, Promise<void>>();
  const begin = (p: Page) => {
    if (!started.has(p)) started.set(p, start(p));
    return started.get(p)!;
  };
  for (const p of context.pages()) await begin(p);
  context.on('page', (p) => void begin(p));
  return {
    ready: begin,
    collect,
    async stop() {
      for (const p of [...active.keys()]) await collect(p);
      return mergeCoverage(collected);
    },
  };
}
