// Tests the queue and the worker with fake connections. Slides 10 and 11.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { afterOrderAfter } from '../src/features/after-order.js';
import { createQueue } from '../src/features/queue.js';
import { processJob, startWorker } from '../src/worker.js';

// A fake database that acts like the sent_emails table: one row per order.
function createFakeDb() {
  const emails = new Set();
  async function query(sql, [orderId]) {
    const isNew = !emails.has(orderId);
    emails.add(orderId);
    return { rowCount: isNew ? 1 : 0 };
  }
  return { emails, query };
}

// A fake Redis connection that never gets connected, so nothing is sent.
class FakeRedis extends EventEmitter {
  status = 'wait';
  options = { maxRetriesPerRequest: null };
  connect() { return new Promise(() => {}); }
  disconnect() {}
  duplicate() { return new FakeRedis(); }
}

test('afterOrderAfter only adds a job, with the order id as job id', async () => {
  const added = [];
  const queue = { add: async (...args) => added.push(args) };
  const order = { id: 7, customerId: 1, failTimes: 0 };
  await afterOrderAfter(queue, order);
  assert.deepEqual(added, [['after-order', order, { jobId: 'order-7' }]]);
});

test('the queue tries a job 3 times with a longer pause each time', () => {
  const queue = createQueue(new FakeRedis());
  assert.equal(queue.name, 'after-order');
  assert.equal(queue.defaultJobOptions.attempts, 3);
  assert.deepEqual(queue.defaultJobOptions.backoff, { type: 'exponential', delay: 1000 });
});

test('a job that fails twice works the third time', async () => {
  const db = createFakeDb();
  const job = { data: { id: 1, customerId: 1, failTimes: 2 }, attemptsMade: 0 };

  await assert.rejects(processJob(db, job), /on purpose/);
  job.attemptsMade = 1; // BullMQ counts up after each failed try.
  await assert.rejects(processJob(db, job), /on purpose/);
  assert.equal(db.emails.size, 0);

  job.attemptsMade = 2;
  await processJob(db, job);
  assert.equal(db.emails.size, 1);
});

test('running the same job twice gives exactly one email', async () => {
  const db = createFakeDb();
  const job = { data: { id: 2, customerId: 1, failTimes: 0 }, attemptsMade: 0 };
  await processJob(db, job);
  await processJob(db, job);
  assert.equal(db.emails.size, 1);
});

test('startWorker listens on the same queue', async () => {
  const worker = startWorker({ db: createFakeDb(), connection: new FakeRedis() });
  assert.equal(worker.name, 'after-order');
  await worker.close(true); // true: do not wait for Redis.
});
