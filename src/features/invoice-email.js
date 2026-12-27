// Pretends to make an invoice and send an email. Slides 10 and 11.
// Nothing real is ever sent. The waiting time stands in for slow services.
import { setTimeout as wait } from 'node:timers/promises';

const INVOICE_MS = 300;
const EMAIL_MS = 500;

export async function makeInvoice(order) {
  await wait(INVOICE_MS);
}

// Returns false if this order already got its email.
export async function sendEmail(db, order) {
  await wait(EMAIL_MS);
  const result = await db.query(
    'INSERT INTO sent_emails (order_id) VALUES ($1) ON CONFLICT DO NOTHING',
    [order.id],
  );
  return result.rowCount === 1;
}
