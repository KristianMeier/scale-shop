// Decides what is switched on in each step. Slide 3: change one thing at a time.
// This is the only file that reads the STEP environment variable.

// The number of orders in db/seed.sql. Higher ids were made by visitors.
export const SEED_ORDERS = 1_000_000;

export function getConfig(step = Number(process.env.STEP ?? 5)) {
  if (![1, 2, 3, 4, 5].includes(step)) {
    throw new Error('STEP must be 1, 2, 3, 4 or 5');
  }
  return {
    step,
    useIndex: step >= 2,       // slide 6
    useSmallQuery: step >= 2,  // slide 7
    useCache: step >= 3,       // slides 8 and 9
    useQueue: step >= 4,       // slides 10 and 11
    useRedisCart: step >= 5,   // slide 13
    copies: step >= 5 ? 3 : 1, // slide 12
  };
}
