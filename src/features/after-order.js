// What happens after an order is saved. Slide 10.
import { makeInvoice, sendEmail } from './invoice-email.js';

// Before: the customer waits for both the invoice and the email.
export async function afterOrderBefore(db, order) {
  await makeInvoice(order);
  await sendEmail(db, order);
}

// After: put a job in the queue. Owner: jobs. Empty until phase 2.
export async function afterOrderAfter(queue, order) {
  throw new Error('Not built yet');
}
