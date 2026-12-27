// The shop buttons: calls the four endpoints and times each answer. Slide 5.
export const CUSTOMER_ID = 1;
export const PRODUCT_ID = 1;

const post = (body) => ({
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});
const inCart = ({ items }) => `${items.reduce((sum, item) => sum + item.quantity, 0)} in the cart`;

// One entry per button. "describe" turns the shop's answer into a short text.
export function shopButtons(cartId) {
  return [
    {
      label: 'My orders',
      path: `/customers/${CUSTOMER_ID}/orders`,
      describe: (orders) => `${orders.length} orders`,
    },
    {
      label: 'Top products',
      path: '/top-products',
      describe: (products) => `${products.length} products`,
    },
    {
      label: 'Place order',
      path: '/orders',
      options: post({ customerId: CUSTOMER_ID, productId: PRODUCT_ID, quantity: 1 }),
      describe: ({ id }) => `Order ${id} saved`,
    },
    {
      label: 'Add to cart',
      path: '/cart',
      options: post({ cartId, productId: PRODUCT_ID }),
      describe: inCart,
    },
    { label: 'Show cart', path: `/cart?cartId=${cartId}`, describe: inCart },
  ];
}

// Calls one endpoint. The time includes reading the whole answer.
export async function callShop(fetchFn, button, now = () => performance.now()) {
  const start = now();
  let response;
  try {
    response = await fetchFn(button.path, button.options);
    const body = await response.json();
    const ms = Math.round(now() - start);
    const copy = response.headers.get('x-served-by') ?? '-';
    const text = response.ok
      ? button.describe(body)
      : `Error ${response.status}: ${body.error ?? 'something went wrong'}`;
    return { label: button.label, ok: response.ok, text, ms, copy };
  } catch {
    // No answer at all, or an answer that is not JSON (for example an nginx error page).
    const text = response ? `Error ${response.status}` : 'The shop did not answer';
    const copy = response?.headers.get('x-served-by') ?? '-';
    return { label: button.label, ok: false, text, ms: Math.round(now() - start), copy };
  }
}
