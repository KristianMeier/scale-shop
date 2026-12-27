// Saves a new order. The customer always waits for this part. Slide 10.
export async function saveOrder(db, { customerId, productId, quantity }) {
  const price = 100; // Simplified: every product costs the same.
  const { rows } = await db.query(
    `INSERT INTO orders (customer_id, product_id, quantity, total, shipping_address, note)
     VALUES ($1, $2, $3, $4, 'Example Street 1, 1000 Sample Town', '')
     RETURNING id`,
    [customerId, productId, quantity, price * quantity],
  );
  return rows[0].id;
}
