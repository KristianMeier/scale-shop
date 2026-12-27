// Tests that each step switches on the right things.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getConfig } from '../src/config.js';

test('step 1 has nothing switched on', () => {
  assert.deepEqual(getConfig(1), {
    step: 1, useIndex: false, useSmallQuery: false, useCache: false,
    useQueue: false, useRedisCart: false, copies: 1,
  });
});

test('every step keeps what the earlier steps switched on', () => {
  const count = (step) => Object.values(getConfig(step)).filter((v) => v === true).length;
  assert.deepEqual([1, 2, 3, 4, 5].map(count), [0, 2, 3, 4, 5]);
  assert.equal(getConfig(5).copies, 3);
});

test('an unknown step is refused', () => {
  for (const step of [0, 6, NaN]) assert.throws(() => getConfig(step));
});
