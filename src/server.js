// Starts one copy of the shop. Slides 2 and 12.
import { getConfig } from './config.js';
import { connectDatabase, connectRedis } from './connections.js';
import { createApp } from './app.js';
import { createQueue } from './features/queue.js';
import { createMemoryCart, createRedisCart } from './features/cart.js';

const config = getConfig();
const copyName = process.env.COPY_NAME ?? 'copy-1';
const db = connectDatabase();
const redis = connectRedis();
const queue = config.useQueue ? createQueue(redis) : null;
const cart = config.useRedisCart ? createRedisCart(redis) : createMemoryCart();

createApp({ config, db, redis, queue, cart, copyName }).listen(3000, () => {
  console.log(`${copyName} is ready at step ${config.step}`);
});
