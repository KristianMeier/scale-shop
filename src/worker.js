// Takes jobs from the queue and makes the invoice and the email. Slides 10 and 11.
// Run it with: node src/worker.js
import { Worker } from 'bullmq';
import { connectDatabase, connectRedis } from './connections.js';
import { makeInvoice, sendEmail } from './features/invoice-email.js';

// Does one job. If it throws an error, the queue tries the job again later.
export async function processJob(db, job) {
  const order = job.data;
  await makeInvoice(order);

  // For the demo: fail the first `failTimes` tries. attemptsMade starts at 0.
  if (job.attemptsMade < order.failTimes) {
    throw new Error(`Order ${order.id}: failing on purpose`);
  }

  // A job can run more than once. sendEmail never counts an order twice.
  await sendEmail(db, order);
}

export function startWorker({ db, connection }) {
  const worker = new Worker('after-order', (job) => processJob(db, job), {
    connection,
    concurrency: 10, // Work on up to 10 jobs at the same time.
  });
  worker.on('completed', (job) => console.log(`Done: ${job.id}`));
  worker.on('failed', (job, error) => console.log(`Failed: ${job?.id}. ${error.message}`));
  worker.on('error', (error) => console.error(error));
  return worker;
}

// True only for "node src/worker.js", not when a test imports this file.
if (import.meta.main) {
  startWorker({ db: connectDatabase(), connection: connectRedis() });
  console.log('Worker is ready');
}
