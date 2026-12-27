-- The tables of the shop. Slide 2: one database behind everything.
-- There is no index on customer_id. That is the slow part we fix in step 2.
CREATE TABLE products (
  id   int PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE orders (
  id               int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id      int NOT NULL,
  product_id       int NOT NULL,
  quantity         int NOT NULL,
  total            numeric(10, 2) NOT NULL,
  order_date       timestamptz NOT NULL DEFAULT now(),
  shipping_address text NOT NULL,
  note             text NOT NULL
);

-- One row per order, so one order can never get two emails (slide 11).
CREATE TABLE sent_emails (
  order_id int PRIMARY KEY,
  sent_at  timestamptz NOT NULL DEFAULT now()
);
