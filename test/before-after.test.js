// Tests the before/after table with a tiny fake page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { beforeAfter } from '../public/before-after.js';

const doc = {
  createElement: () => ({ children: [], append(child) { this.children.push(child); } }),
};
const result = (step, errors) => ({
  step, levels: [{ connections: 1000, requestsPerSecond: step * 1000, p95Ms: 5, errors }],
});

test('nothing is shown until both step 1 and step 5 are measured', () => {
  assert.deepEqual(beforeAfter(doc, [result(1, 9)]), []);
});

test('step 1 and step 5 are shown side by side', () => {
  const [, table] = beforeAfter(doc, [result(1, 9), result(3, 4), result(5, 0)]);
  const texts = table.children.map((row) => row.children.map((cell) => cell.textContent));
  assert.deepEqual(texts.slice(1), [
    ['Requests/s', '1,000', '5,000'], ['p95', '5 ms', '5 ms'], ['Errors', '9', '0'],
  ]);
});
