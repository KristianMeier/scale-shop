// Finds a customer's orders. Slide 7: fetch only what you show.

// Before: every column of every order.
export async function listOrdersBefore(db, customerId) {
  const { rows } = await db.query(
    `SELECT *
     FROM orders
     WHERE customer_id = $1`,
    [customerId],
  );
  return rows;
}

// After: 3 columns, 20 orders. Owner: database. Empty until phase 2.
export async function listOrdersAfter(db, customerId) {
  throw new Error('Not built yet');
}
