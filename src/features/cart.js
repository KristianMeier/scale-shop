// The shopping cart. Slide 13: keep nothing in the server.

// Before: the cart lives in this copy's own memory. Other copies cannot see it.
export function createMemoryCart() {
  const carts = new Map();

  async function get(cartId) {
    const items = carts.get(cartId) ?? new Map();
    return [...items].map(([productId, quantity]) => ({ productId, quantity }));
  }

  async function add(cartId, productId) {
    const items = carts.get(cartId) ?? new Map();
    items.set(productId, (items.get(productId) ?? 0) + 1);
    carts.set(cartId, items);
    return get(cartId);
  }

  return { get, add };
}

// After: the cart lives in Redis. Owner: servers. Empty until phase 2.
export function createRedisCart(redis) {
  throw new Error('Not built yet');
}
