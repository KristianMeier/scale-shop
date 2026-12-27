// Finds the ten products that sell the most. Slides 8 and 9.

// Before: add up a million orders, every single time.
export async function topProductsBefore(db) {
  const { rows } = await db.query(
    `SELECT p.id AS product_id, p.name, sum(o.quantity)::int AS sold
     FROM orders o
     JOIN products p ON p.id = o.product_id
     GROUP BY p.id, p.name
     ORDER BY sold DESC, p.id
     LIMIT 10`,
  );
  return rows;
}

// After: remember the answer for 30 seconds. Owner: cache. Empty until phase 2.
export async function topProductsAfter(db, redis) {
  throw new Error('Not built yet');
}
