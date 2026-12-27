// Tests the Redis cart and the nginx config for three copies. Slides 12 and 13.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRedisCart } from '../src/features/cart.js';

// A fake Redis with only the two commands the cart needs. Like the real one,
// it stores text, and each command happens in one go.
function fakeRedis() {
  const hashes = new Map();
  return {
    hashes,
    async hgetall(key) {
      return Object.fromEntries(hashes.get(key) ?? []);
    },
    async hincrby(key, field, amount) {
      const hash = hashes.get(key) ?? new Map();
      const value = Number(hash.get(String(field)) ?? 0) + amount;
      hashes.set(key, hash.set(String(field), String(value)));
      return value;
    },
  };
}

test('an unknown cart is empty', async () => {
  assert.deepEqual(await createRedisCart(fakeRedis()).get('abc'), []);
});

test('a cart saved through one copy can be read through another', async () => {
  const redis = fakeRedis();
  const copy1 = createRedisCart(redis);
  const copy2 = createRedisCart(redis);

  const items = await copy1.add('abc', 5);

  assert.deepEqual(items, [{ productId: 5, quantity: 1 }]);
  assert.deepEqual(await copy2.get('abc'), items);
  assert.deepEqual([...redis.hashes.keys()], ['cart:abc']);
});

test('two clicks at the same time are both counted', async () => {
  const redis = fakeRedis();
  const copy1 = createRedisCart(redis);
  const copy2 = createRedisCart(redis);

  await Promise.all([copy1.add('abc', 5), copy2.add('abc', 5)]);

  assert.deepEqual(await copy1.get('abc'), [{ productId: 5, quantity: 2 }]);
});

test('nginx shares the traffic between the three copies', () => {
  const conf = readFileSync(new URL('../nginx/three-copies.conf', import.meta.url), 'utf8');
  for (const app of ['app1', 'app2', 'app3']) {
    assert.match(conf, new RegExp(`server ${app}:3000;`));
  }
});
