// The web shop's endpoints. Slide 2.
// Each endpoint picks the "Before" or the "After" version from the config.
import express from 'express';
import { listOrdersBefore, listOrdersAfter } from './features/order-list.js';
import { topProductsBefore, topProductsAfter } from './features/top-products.js';
import { afterOrderBefore, afterOrderAfter } from './features/after-order.js';
import { saveOrder } from './features/save-order.js';

const isId = (value) => Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
const isCartId = (value) => typeof value === 'string' && /^[\w-]{1,64}$/.test(value);

export function createApp({ config, db, redis, queue, cart, copyName }) {
  const app = express();
  app.use((req, res, next) => {
    res.set('X-Served-By', copyName);
    next();
  });
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ step: config.step }));

  app.get('/customers/:id/orders', async (req, res) => {
    const id = Number(req.params.id);
    if (!isId(id)) return res.status(400).json({ error: 'Unknown customer id' });
    res.json(config.useSmallQuery
      ? await listOrdersAfter(db, id)
      : await listOrdersBefore(db, id));
  });

  app.get('/top-products', async (req, res) => {
    res.json(config.useCache
      ? await topProductsAfter(db, redis)
      : await topProductsBefore(db));
  });

  app.post('/orders', async (req, res) => {
    const { customerId, productId, quantity, failTimes = 0 } = req.body ?? {};
    if (![customerId, productId, quantity].every(isId) || ![0, 1, 2, 3].includes(failTimes)) {
      return res.status(400).json({ error: 'Send customerId, productId and quantity' });
    }
    const id = await saveOrder(db, { customerId, productId, quantity });
    const order = { id, customerId, failTimes };
    if (config.useQueue) await afterOrderAfter(queue, order);
    else await afterOrderBefore(db, order);
    res.status(201).json({ id });
  });

  app.get('/cart', async (req, res) => {
    if (!isCartId(req.query.cartId)) return res.status(400).json({ error: 'Send a cartId' });
    res.json({ items: await cart.get(req.query.cartId) });
  });

  app.post('/cart', async (req, res) => {
    const { cartId, productId } = req.body ?? {};
    if (!isCartId(cartId) || !isId(productId)) {
      return res.status(400).json({ error: 'Send cartId and productId' });
    }
    res.json({ items: await cart.add(cartId, productId) });
  });

  app.get('/results.json', (req, res) => res.sendFile('results.json', { root: '.' }));
  app.use(express.static('public'));

  // Express sends every error here, for example a body that is not valid JSON.
  app.use((error, req, res, next) => {
    const status = error.status ?? 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Bad request' });
  });
  return app;
}
