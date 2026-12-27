// Tests the Redis cache for the top products, with a fake database and a fake Redis. Slides 8 and 9.
import test from 'node:test';
import assert from 'node:assert/strict';
import { topProductsAfter } from '../src/features/top-products.js';

const products = [{ product_id: 3, name: 'Mug', sold: 12 }];

// Counts the queries, so we can see when the database was asked.
function fakeDatabase() {
  const db = {
    queries: 0,
    async query() {
      db.queries += 1;
      return { rows: products };
    },
  };
  return db;
}

// Works like Redis for get and set with 'EX'. The test moves the clock by hand.
function fakeRedis() {
  const keys = new Map();
  const redis = {
    seconds: 0,
    async get(key) {
      const entry = keys.get(key);
      return entry && redis.seconds < entry.expiresAt ? entry.value : null;
    },
    async set(key, value, mode, ttl) {
      assert.equal(typeof value, 'string');
      assert.equal(mode, 'EX');
      keys.set(key, { value, expiresAt: redis.seconds + ttl });
      return 'OK';
    },
  };
  return redis;
}

test('not found: asks the database and saves the answer', async () => {
  const db = fakeDatabase();
  const redis = fakeRedis();
  assert.deepEqual(await topProductsAfter(db, redis), products);
  assert.equal(db.queries, 1);
  assert.deepEqual(JSON.parse(await redis.get('top-products')), products);
});

test('found: answers from Redis without asking the database', async () => {
  const db = fakeDatabase();
  const redis = fakeRedis();
  await redis.set('top-products', JSON.stringify(products), 'EX', 30);
  assert.deepEqual(await topProductsAfter(db, redis), products);
  assert.equal(db.queries, 0);
});

test('the answer expires after 30 seconds', async () => {
  const db = fakeDatabase();
  const redis = fakeRedis();
  await topProductsAfter(db, redis);

  redis.seconds = 29;
  await topProductsAfter(db, redis);
  assert.equal(db.queries, 1);

  redis.seconds = 30;
  await topProductsAfter(db, redis);
  assert.equal(db.queries, 2);
});
