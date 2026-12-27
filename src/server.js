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

const app = createApp({ config, db, redis, queue, cart, copyName });

// backlog: how many new connections may wait in line. Node's normal 511 is too few
// when 1,000 visitors arrive at once. The rest would be turned away.
app.listen({ port: 3000, backlog: 4096 }, () => {
  console.log(`${copyName} is ready at step ${config.step}`);
});
