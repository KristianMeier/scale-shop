// Adds or removes the index on orders. Slide 6.
// Owner: database.
// An index is like the index in a book: Postgres can jump straight to one
// customer's orders, already sorted by date, instead of reading every order.
export async function setOrderIndex(db, enabled) {
  // IF NOT EXISTS and IF EXISTS make it safe to run this twice.
  await db.query(enabled
    ? 'CREATE INDEX IF NOT EXISTS orders_customer_date ON orders (customer_id, order_date)'
    : 'DROP INDEX IF EXISTS orders_customer_date');
}
