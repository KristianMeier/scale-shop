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

// After: 3 columns, 20 orders. Owner: database.
// ORDER BY ... DESC puts the newest order first, and LIMIT stops at 20.
export async function listOrdersAfter(db, customerId) {
  const { rows } = await db.query(
    `SELECT id, order_date, total
     FROM orders
     WHERE customer_id = $1
     ORDER BY order_date DESC
     LIMIT 20`,
    [customerId],
  );
  return rows;
}
