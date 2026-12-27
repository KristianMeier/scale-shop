// Opens the connections to Postgres and Redis. Slide 14.
import pg from 'pg';
import { Redis } from 'ioredis';

export function connectDatabase() {
  // Each copy of the app may run at most 10 queries at the same time.
  return new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
}

export function connectRedis() {
  // BullMQ workers need maxRetriesPerRequest to be null.
  return new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
}
