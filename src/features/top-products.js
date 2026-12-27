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

// After: remember the answer for 30 seconds in Redis.
export async function topProductsAfter(db, redis) {
  // 1. Look in Redis first. It answers null when it has nothing.
  const saved = await redis.get('top-products');
  if (saved !== null) return JSON.parse(saved);

  // 2. Not found: ask the database, the slow way.
  const products = await topProductsBefore(db);

  // 3. Save the answer. Redis only stores text, and 'EX', 30 makes it
  //    delete the answer after 30 seconds.
  await redis.set('top-products', JSON.stringify(products), 'EX', 30);
  return products;
}
