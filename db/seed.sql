-- Fills the shop with made-up data. Slides 2 and 6.
-- setseed() makes random() give the same numbers every time.
SELECT setseed(0.42);

INSERT INTO products (id, name)
SELECT n, 'Product ' || n FROM generate_series(1, 200) AS n;

-- 1,000,000 orders from 5,000 customers: about 200 orders each.
-- The number is repeated as SEED_ORDERS in src/config.js.
INSERT INTO orders (customer_id, product_id, quantity, total, order_date, shipping_address, note)
SELECT
  1 + floor(random() * 5000)::int,
  1 + floor(random() * 200)::int,
  1 + floor(random() * 5)::int,
  round((10 + random() * 490)::numeric, 2),
  timestamptz '2025-01-01 00:00:00+00' + random() * interval '365 days',
  'Example Street ' || n || ', 1000 Sample Town',
  repeat('Please leave the parcel at the door. ', 3)
FROM generate_series(1, 1000000) AS n;

-- Tidies the table and updates the statistics Postgres plans with.
VACUUM ANALYZE orders;
