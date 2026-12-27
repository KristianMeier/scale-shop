// The load test itself. It never changes between steps. Slides 4 and 15.
export const LEVELS = [1, 100, 1000]; // connections open at the same time
export const SECONDS = 15;            // how long each level runs
export const WARM_UP = { connections: 10, seconds: 5 };
export const TIMEOUT_SECONDS = 10;    // a request slower than this has failed

const json = { 'content-type': 'application/json' };

// Ten requests: 4 order lists, 2 top products, 1 new order, 3 cart calls.
// Every visitor gets their own number, so they use different customers and carts.
export function requestsFor(visitor) {
  const customer = (n) => 1 + ((visitor * 37 + n * 101) % 5000);
  const orders = (n) => ({ method: 'GET', path: `/customers/${customer(n)}/orders` });
  const topProducts = { method: 'GET', path: '/top-products' };
  const getCart = { method: 'GET', path: `/cart?cartId=visitor-${visitor}` };
  const addToCart = {
    method: 'POST', path: '/cart', headers: json,
    body: JSON.stringify({ cartId: `visitor-${visitor}`, productId: 1 + (visitor % 200) }),
  };
  const newOrder = {
    method: 'POST', path: '/orders', headers: json,
    body: JSON.stringify({ customerId: customer(0), productId: 1 + (visitor % 200), quantity: 1 }),
  };
  const all = [
    orders(1), topProducts, orders(2), addToCart, getCart,
    orders(3), topProducts, orders(4), getCart, newOrder,
  ];
  // Visitors start at different places, so they do not all ask the same thing at once.
  const start = visitor % all.length;
  return [...all.slice(start), ...all.slice(0, start)];
}
