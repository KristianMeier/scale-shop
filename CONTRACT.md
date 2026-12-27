# Contract

What every part is called, what it returns, and who owns it.
The agents work at the same time and cannot see each other's work, so this file is what they agree on.

## Rules

- Edit only the files you own. Need a change somewhere else? Write it in your answer.
- Connections are passed in as arguments, so every function can be tested with a fake.
- The "Before" and "After" versions live in the same file. Do not change a "Before" version.
- At most about 80 lines per file. The first lines say what the file does and which slide it belongs to.
- Use simple words and simple code. The readers see Redis, queues and indexes for the first time.
- Test with `node --test test/<your-file>.test.js`. Do not start Docker or the load test.

## database (slides 6 and 7)

Owns `src/features/order-list.js`, `src/features/order-index.js`, `test/orders.test.js`

- `listOrdersBefore(db, customerId)` → `Promise<Order[]>`: all rows, all columns (done)
- `listOrdersAfter(db, customerId)` → `Promise<{id, order_date, total}[]>`: at most 20, newest first
- `setOrderIndex(db, enabled)` → `Promise<void>`: creates or drops the index on
  `(customer_id, order_date)`. Safe to run twice.

## cache (slides 8 and 9)

Owns `src/features/top-products.js`, `test/top-products.test.js`

- `topProductsBefore(db)` → `Promise<{product_id, name, sold}[]>`: top 10 (done)
- `topProductsAfter(db, redis)` → same shape. Redis key `top-products`, expires after 30 seconds.

## jobs (slides 10 and 11)

Owns `src/features/after-order.js`, `src/features/queue.js`, `src/worker.js`, `test/jobs.test.js`

- `order` is `{id, customerId, failTimes}`. `failTimes` is how many tries should fail, for the demo.
- `afterOrderBefore(db, order)` → `Promise<void>`: waits for invoice and email (done)
- `afterOrderAfter(queue, order)` → `Promise<void>`: only adds a job.
  Job name `after-order`, data is `order`, job id `order-<id>`.
- `createQueue(connection)` → BullMQ `Queue` named `after-order`: up to 3 tries, a longer pause each time
- `processJob(db, job)` → `Promise<void>`: makes the invoice, fails on purpose while
  `job.attemptsMade < failTimes`, then sends the email
- `startWorker({db, connection})` → BullMQ `Worker` for the same queue
- `node src/worker.js` starts the worker. Importing the file must not start anything.

## servers (slides 12 and 13)

Owns `nginx/three-copies.conf`, `src/features/cart.js`, `test/cart.test.js`

- `three-copies.conf` is a complete nginx config like `one-copy.conf`. It shares the traffic
  between `app1:3000`, `app2:3000` and `app3:3000`.
- `createMemoryCart()` → `{get(cartId), add(cartId, productId)}` (done)
- `createRedisCart(redis)` → the same two functions. Redis key `cart:<cartId>`.
- Both functions return `Promise<{productId: number, quantity: number}[]>`

## dashboard (slide 15)

Owns everything in `public/`, `test/dashboard.test.js`. Uses only the HTTP API below.

## lead

Owns everything else. Others may use, but not change:

- `getConfig(step)` → `{step, useIndex, useSmallQuery, useCache, useQueue, useRedisCart, copies}`
- `connectDatabase()` → `pg.Pool`, `connectRedis()` → ioredis client
- `makeInvoice(order)` → `Promise<void>`: simulated wait
- `sendEmail(db, order)` → `Promise<boolean>`: `false` if the order already got its email.
  The table `sent_emails` has `order_id` as primary key, so one order is never recorded twice.

## HTTP API

Every answer from the app has the header `X-Served-By`: `copy-1`, `copy-2` or `copy-3`.
Bad input gives `400 {error}`.

| Request | Answer |
|---|---|
| `GET /health` | `200 {step}` |
| `GET /customers/:id/orders` | `200 Order[]` |
| `GET /top-products` | `200 {product_id, name, sold}[]` |
| `POST /orders` `{customerId, productId, quantity, failTimes?}` | `201 {id}` |
| `GET /cart?cartId=abc` | `200 {items}` |
| `POST /cart` `{cartId, productId}` | `200 {items}` |
| `GET /results.json` | `200 Result[]` |

`cartId` is 1-64 letters, digits, `_` or `-`.

## results.json

A list with one item per measured step. It is `[]` before the first load test.

    {step, name, measuredAt, levels: [{connections, requestsPerSecond, p95Ms, errors}]}

`connections` is 1, 100 or 1000. `p95Ms` is `null` if nothing was answered.
`errors` counts connection errors, timeouts and answers that are not 2xx.
