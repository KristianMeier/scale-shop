// Runs once before the app starts: adds or removes the index. Slide 6.
import { getConfig } from './config.js';
import { connectDatabase } from './connections.js';
import { setOrderIndex } from './features/order-index.js';

const { step, useIndex } = getConfig();
const db = connectDatabase();
await setOrderIndex(db, useIndex);
await db.end();
console.log(`Setup done for step ${step}. Index: ${useIndex ? 'yes' : 'no'}`);
