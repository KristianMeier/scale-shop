// Cleans up between steps, so every load test starts from the same place. Slide 15.
// Removes the orders visitors made, and empties the cache, the queue and the carts.
import { SEED_ORDERS } from './config.js';
import { connectDatabase, connectRedis } from './connections.js';

const db = connectDatabase();
const redis = connectRedis();
await db.query('DELETE FROM orders WHERE id > $1', [SEED_ORDERS]);
await db.query('TRUNCATE sent_emails');
await db.query('VACUUM ANALYZE orders');
await redis.flushdb();
await db.end();
await redis.quit();
console.log('Reset done');
