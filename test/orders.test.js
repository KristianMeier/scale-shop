// Tests the fast order query and the index, with a fake database. Slides 6 and 7.
import test from 'node:test';
import assert from 'node:assert/strict';
import { listOrdersAfter } from '../src/features/order-list.js';
import { setOrderIndex } from '../src/features/order-index.js';

// Remembers every query instead of running it.
function fakeDatabase(rows = []) {
  const calls = [];
  return {
    calls,
    async query(sql, values) {
      // One space everywhere, so line breaks do not matter in the tests.
      calls.push({ sql: sql.replace(/\s+/g, ' '), values });
      return { rows };
    },
  };
}

test('asks for 3 columns and 20 orders, newest first', async () => {
  const db = fakeDatabase();
  await listOrdersAfter(db, 7);
  assert.equal(db.calls.length, 1);
  assert.equal(db.calls[0].sql,
    'SELECT id, order_date, total FROM orders WHERE customer_id = $1 ORDER BY order_date DESC LIMIT 20');
});

test('passes the customer id as a parameter and returns the rows', async () => {
  const rows = [{ id: 1, order_date: new Date('2025-05-05'), total: '12.50' }];
  const db = fakeDatabase(rows);
  assert.deepEqual(await listOrdersAfter(db, 4711), rows);
  assert.deepEqual(db.calls[0].values, [4711]);
  assert.ok(!db.calls[0].sql.includes('4711'));
});

test('creates the index on (customer_id, order_date), also when run twice', async () => {
  const db = fakeDatabase();
  await setOrderIndex(db, true);
  await setOrderIndex(db, true);
  const sql = 'CREATE INDEX IF NOT EXISTS orders_customer_date ON orders (customer_id, order_date)';
  assert.deepEqual(db.calls.map((call) => call.sql), [sql, sql]);
});

test('drops the index, also when it is not there', async () => {
  const db = fakeDatabase();
  await setOrderIndex(db, false);
  await setOrderIndex(db, false);
  const sql = 'DROP INDEX IF EXISTS orders_customer_date';
  assert.deepEqual(db.calls.map((call) => call.sql), [sql, sql]);
});
