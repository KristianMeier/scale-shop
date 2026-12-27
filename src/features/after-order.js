// What happens after an order is saved. Slide 10.
import { makeInvoice, sendEmail } from './invoice-email.js';

// Before: the customer waits for both the invoice and the email.
export async function afterOrderBefore(db, order) {
  await makeInvoice(order);
  await sendEmail(db, order);
}

// After: put a job in the queue and answer the customer at once. The worker does the rest.
// The job id comes from the order, so adding the same order twice gives only one job.
export async function afterOrderAfter(queue, order) {
  await queue.add('after-order', order, { jobId: `order-${order.id}` });
}
