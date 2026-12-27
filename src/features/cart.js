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

// After: the cart lives in Redis, so all copies see the same cart. Owner: servers.
// A cart is one Redis hash: each field is a product id, its value is the quantity.
export function createRedisCart(redis) {
  async function get(cartId) {
    const items = await redis.hgetall(`cart:${cartId}`);
    // Redis answers with text, so turn it back into numbers.
    return Object.entries(items).map(([productId, quantity]) => ({
      productId: Number(productId),
      quantity: Number(quantity),
    }));
  }

  async function add(cartId, productId) {
    // HINCRBY adds 1 inside Redis in one go, so two clicks at once both count.
    await redis.hincrby(`cart:${cartId}`, productId, 1);
    return get(cartId);
  }

  return { get, add };
}
