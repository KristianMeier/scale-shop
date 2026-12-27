// Tests the endpoints at step 1 over HTTP, with a fake database.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { getConfig } from '../src/config.js';
import { createMemoryCart } from '../src/features/cart.js';

const queries = [];
const db = {
  async query(sql, values) {
    queries.push(sql);
    return { rows: [{ id: 42, customer_id: values?.[0] }], rowCount: 1 };
  },
};

let server;
let url;
test.before(async () => {
  const app = createApp({ config: getConfig(1), db, cart: createMemoryCart(), copyName: 'copy-1' });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = (path, body) => fetch(url + path, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
});

test('orders are listed, and the copy tells its name', async () => {
  const response = await fetch(`${url}/customers/7/orders`);
  assert.equal(response.headers.get('x-served-by'), 'copy-1');
  assert.deepEqual(await response.json(), [{ id: 42, customer_id: 7 }]);
});

test('a new order waits for the invoice and the email at step 1', async () => {
  const start = performance.now();
  const response = await post('/orders', { customerId: 1, productId: 2, quantity: 3 });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: 42 });
  assert.ok(performance.now() - start >= 750);
  assert.ok(queries.some((sql) => sql.includes('sent_emails')));
});

test('the cart remembers products and counts them', async () => {
  await post('/cart', { cartId: 'abc', productId: 5 });
  await post('/cart', { cartId: 'abc', productId: 5 });
  const { items } = await (await fetch(`${url}/cart?cartId=abc`)).json();
  assert.deepEqual(items, [{ productId: 5, quantity: 2 }]);
});

test('a body that is not JSON gives a JSON error', async () => {
  const response = await fetch(`${url}/cart`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad',
  });
  assert.equal(response.status, 400);
  assert.equal(response.headers.get('x-served-by'), 'copy-1');
  assert.deepEqual(await response.json(), { error: 'Bad request' });
});

test('bad input gives 400', async () => {
  assert.equal((await fetch(`${url}/customers/abc/orders`)).status, 400);
  assert.equal((await fetch(`${url}/cart`)).status, 400);
  assert.equal((await post('/cart', { cartId: 'a:b', productId: 1 })).status, 400);
  assert.equal((await post('/orders', { customerId: 1 })).status, 400);
});
