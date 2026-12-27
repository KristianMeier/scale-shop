// Creates the queue for work that can wait. Slides 10 and 11.
// The queue lives in Redis, so jobs are not lost if the app restarts.
import { Queue } from 'bullmq';

export function createQueue(connection) {
  return new Queue('after-order', {
    connection,
    defaultJobOptions: {
      // Try each job up to 3 times.
      attempts: 3,
      // Wait 1 second before try two, and 2 seconds before try three.
      backoff: { type: 'exponential', delay: 1000 },
    },
  });
}
