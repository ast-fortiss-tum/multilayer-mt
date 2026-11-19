export type PageKeyQuery = 'all' | 'none' | string[];

/**
 * Rewrite rules `[regex, replacement]` (applied globally, in order) to page
 * keys and network endpoint URLs. They make keys stable when URLs carry
 * run-specific data, e.g. `[["Q9[0-9a-f]{8}", "Q9#"]]` for test-generated ids.
 */
export type KeyNormalizer = Array<[string, string]>;

export function normalizeKey(key: string, rules?: KeyNormalizer): string {
  if (!rules) return key;
  for (const [p, r] of rules) key = key.replace(new RegExp(p, 'g'), r);
  return key;
}

/** origin + pathname of a URL, normalised (used to identify network endpoints). */
export function urlBaseOf(href: string, rules?: KeyNormalizer): string {
  try {
    const u = new URL(href);
    return normalizeKey(u.origin + u.pathname, rules);
  } catch {
    return href;
  }
}

/**
 * Page identity used to scope PWEs and DOM mutants: origin + pathname + the
 * (sorted) query parameters selected by `mode`. Must stay identical to the
 * copies inlined in src/browser/*.ts.
 */
export function pageKeyOf(href: string, mode: PageKeyQuery = 'all', rules?: KeyNormalizer): string {
  const u = new URL(href);
  let entries = Array.from(u.searchParams.entries());
  if (mode === 'none') entries = [];
  else if (Array.isArray(mode)) entries = entries.filter(([k]) => mode.includes(k));
  entries.sort((a, b) => (a[0] + '=' + a[1]).localeCompare(b[0] + '=' + b[1]));
  const q = entries.length ? '?' + entries.map(([k, v]) => k + '=' + v).join('&') : '';
  return normalizeKey(u.origin + u.pathname + q, rules);
}

/** Request body as needed to identify an endpoint by its form parameters. */
export interface RequestBody {
  contentType?: string;
  postData?: string | null;
}

/**
 * URL part of a network endpoint key: origin + pathname plus the (sorted)
 * parameters selected by `mode`, taken from the query string and, for
 * form bodies (urlencoded or multipart, see formParamsOf), from the body (MediaWiki's
 * `api.php` and `index.php` dispatch on `action`, sent in either place).
 * `mode: 'none'` gives `urlBaseOf` (the default, query ignored).
 */
export function endpointUrlOf(href: string, mode: PageKeyQuery = 'none', rules?: KeyNormalizer, body?: RequestBody): string {
  if (mode === 'none') return urlBaseOf(href, rules);
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return href;
  }
  let entries = Array.from(u.searchParams.entries());
  // body parameters count only for names the query string does not set
  const inQuery = new Set(entries.map(([k]) => k));
  for (const [k, v] of formParamsOf(body)) if (!inQuery.has(k)) entries.push([k, v]);
  if (Array.isArray(mode)) entries = entries.filter(([k]) => mode.includes(k));
  const uniq = [...new Set(entries.map(([k, v]) => k + '=' + v))].sort();
  return normalizeKey(u.origin + u.pathname + (uniq.length ? '?' + uniq.join('&') : ''), rules);
}

/**
 * Plain fields of a form body: `application/x-www-form-urlencoded`, or
 * `multipart/form-data` parts without a filename (mw.Api and VisualEditor
 * send saves as multipart). Other bodies yield nothing.
 */
export function formParamsOf(body?: RequestBody): Array<[string, string]> {
  const ct = body?.contentType || '';
  const data = body?.postData;
  if (!data) return [];
  if (/application\/x-www-form-urlencoded/i.test(ct)) {
    try {
      return Array.from(new URLSearchParams(data).entries());
    } catch {
      return [];
    }
  }
  const b = /multipart\/form-data/i.test(ct) && /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(ct);
  if (!b) return [];
  const out: Array<[string, string]> = [];
  for (const part of data.split('--' + (b[1] || b[2]))) {
    const sep = part.indexOf('\r\n\r\n');
    if (sep < 0) continue;
    const head = part.slice(0, sep);
    const name = /content-disposition:[^\r\n]*;\s*name="([^"]*)"/i.exec(head);
    if (!name || /filename=/i.test(head)) continue;
    out.push([name[1], part.slice(sep + 4).replace(/\r\n$/, '')]);
  }
  return out;
}
