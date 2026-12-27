// Tests the load test's own parts: the safety check, p95, the mix and the table.
import test from 'node:test';
import assert from 'node:assert/strict';
import { assertLocalhost } from '../load/localhost-only.js';
import { p95 } from '../load/p95.js';
import { requestsFor } from '../load/scenario.js';
import { formatTable } from '../load/table.js';

test('only localhost may be tested', () => {
  assert.ok(assertLocalhost('http://localhost:8080'));
  assert.ok(assertLocalhost('http://127.0.0.1:8080'));
  for (const url of ['https://example.com', 'http://localhost.example.com', 'http://localhost@example.com']) {
    assert.throws(() => assertLocalhost(url), /only run against localhost/);
  }
});

test('p95 is the value 95 of 100 are at or below', () => {
  const times = Array.from({ length: 100 }, (_, i) => 100 - i);
  assert.equal(p95(times), 95);
  assert.equal(p95([7]), 7);
  assert.equal(p95([]), null);
});

test('every visitor sends the same mix, starting at different places', () => {
  const mix = (visitor) => requestsFor(visitor)
    .map(({ method, path }) => `${method} ${path.replace(/\d+/g, 'N')}`);
  assert.deepEqual(mix(0).sort(), mix(7).sort());
  assert.notDeepEqual(mix(0), mix(7));
  assert.deepEqual(requestsFor(7), requestsFor(7));
});

test('the table shows real numbers and a dash when one is missing', () => {
  const levels = [{ connections: 100, requestsPerSecond: 12.5, p95Ms: null, errors: 3 }];
  const text = formatTable([{ step: 1, name: 'Before any change', levels }], 100);
  assert.match(text, /1\. Before any change\s+12\.5\s+-\s+3$/);
});
