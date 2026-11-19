import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { endpointUrlOf, normalizeKey, pageKeyOf, urlBaseOf } from '../src/util/pageKey';
import { DEFAULT_CONFIG, validateConfig } from '../src/config';

const RULES: Array<[string, string]> = [['Q9[0-9a-f]{8}', 'Q9#']];

test('pageKeyOf selects and sorts query parameters', () => {
  assert.equal(pageKeyOf('http://h/index.php?b=2&a=1&title=X', 'all'), 'http://h/index.php?a=1&b=2&title=X');
  assert.equal(pageKeyOf('http://h/index.php?b=2&title=X', ['title']), 'http://h/index.php?title=X');
  assert.equal(pageKeyOf('http://h/index.php?b=2', 'none'), 'http://h/index.php');
});

test('pageKeyNormalize makes run-specific ids stable', () => {
  const a = pageKeyOf('http://h/index.php/Software_testing_Q9a1b2c3d4', 'all', RULES);
  const b = pageKeyOf('http://h/index.php/Software_testing_Q9ffffffff', 'all', RULES);
  assert.equal(a, 'http://h/index.php/Software_testing_Q9#');
  assert.equal(a, b);
  assert.equal(
    pageKeyOf('http://h/index.php?title=Page%20Q9a1b2c3d4&action=edit', ['title', 'action'], RULES),
    'http://h/index.php?action=edit&title=Page Q9#',
  );
  assert.equal(urlBaseOf('http://h/rest.php/v1/page/X_Q9a1b2c3d4?x=1', RULES), 'http://h/rest.php/v1/page/X_Q9#');
  assert.equal(normalizeKey('unchanged', undefined), 'unchanged');
});

test('config validation rejects malformed pageKeyNormalize', () => {
  const errsOf = (v: unknown) => {
    try {
      validateConfig({ ...DEFAULT_CONFIG, app: 'x', projectRoot: '.', pageKeyNormalize: v } as any);
      return '';
    } catch (e) {
      return String(e);
    }
  };
  assert.match(errsOf([['(', 'x']]), /invalid regex/);
  assert.match(errsOf(['abc']), /pairs/);
});

test('endpointUrlOf keys endpoints by selected query and form-body parameters', () => {
  const form = { contentType: 'application/x-www-form-urlencoded; charset=UTF-8', postData: 'action=edit&title=Foo&text=hello&token=abc' };
  // default: query and body ignored (backwards compatible with urlBaseOf)
  assert.equal(endpointUrlOf('http://h/api.php?action=query&list=search'), 'http://h/api.php');
  assert.equal(endpointUrlOf('http://h/api.php', 'none', undefined, form), 'http://h/api.php');
  // selected parameters from the query string
  assert.equal(endpointUrlOf('http://h/index.php?title=X&action=edit&oldid=3', ['action']), 'http://h/index.php?action=edit');
  // ... and from a form-encoded POST body, merged and sorted
  assert.equal(endpointUrlOf('http://h/api.php?format=json', ['action', 'format'], undefined, form), 'http://h/api.php?action=edit&format=json');
  // the query string wins over a body parameter of the same name
  assert.equal(endpointUrlOf('http://h/index.php?title=A_B&action=protect', ['action', 'title'], undefined, { contentType: form.contentType, postData: 'title=A+B' }), 'http://h/index.php?action=protect&title=A_B');
  // multipart/form-data fields (file parts are skipped)
  const mp = ['--XyZ', 'Content-Disposition: form-data; name="action"', '', 'visualeditoredit', '--XyZ', 'Content-Disposition: form-data; name="f"; filename="a.txt"', '', 'action=nope', '--XyZ--', ''].join('\r\n');
  assert.equal(endpointUrlOf('http://h/api.php', ['action'], undefined, { contentType: 'multipart/form-data; boundary=XyZ', postData: mp }), 'http://h/api.php?action=visualeditoredit');
  // other body types are not parsed
  assert.equal(endpointUrlOf('http://h/api.php', ['action'], undefined, { contentType: 'application/json', postData: '{"action":"x"}' }), 'http://h/api.php');
  // normalisation applies to the parameter values
  assert.equal(endpointUrlOf('http://h/index.php?title=Page_Q9deadbeef&action=raw', ['title'], [['Q9[0-9a-f]{8}', 'Q9#']]), 'http://h/index.php?title=Page_Q9#');
});

test('config validation rejects malformed network.endpointQuery', () => {
  assert.throws(() => validateConfig({ ...DEFAULT_CONFIG, app: 'x', projectRoot: '.', network: { resourceTypes: ['xhr'], endpointQuery: 'some' } } as any), /endpointQuery/);
  validateConfig({ ...DEFAULT_CONFIG, app: 'x', projectRoot: '.', network: { resourceTypes: ['xhr'], endpointQuery: ['action'] } } as any);
});
