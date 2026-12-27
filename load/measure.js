// Runs the load test and returns the three numbers from slide 5.
import autocannon from 'autocannon';
import { assertLocalhost } from './localhost-only.js';
import { p95 } from './p95.js';
import { LEVELS, SECONDS, WARM_UP, TIMEOUT_SECONDS, requestsFor } from './scenario.js';

export function runLevel(url, connections, seconds) {
  assertLocalhost(url);
  const times = [];
  let visitor = 0;
  return new Promise((resolve, reject) => {
    const test = autocannon({
      url,
      connections,
      duration: seconds,
      timeout: TIMEOUT_SECONDS,
      requests: requestsFor(0),
      setupClient: (client) => client.setRequests(requestsFor(visitor++)),
    }, (error, result) => {
      if (error) return reject(error);
      // A timeout has no response time. Leaving it out would make p95 look too good,
      // so it counts as the longest time we waited.
      for (let i = 0; i < result.timeouts; i++) times.push(TIMEOUT_SECONDS * 1000);
      resolve({
        connections,
        requestsPerSecond: Math.round((result['2xx'] / result.duration) * 10) / 10,
        p95Ms: times.length ? Math.round(p95(times)) : null,
        errors: result.errors + result.non2xx, // errors already includes timeouts
      });
    });
    // Only real answers count. A fast error page must not make p95 look better.
    test.on('response', (client, status, bytes, time) => {
      if (status >= 200 && status < 300) times.push(time);
    });
  });
}

// Requests from the last level may still be waiting for the database. New ones stand
// behind them in line, so when these are answered (one per copy), the line is empty.
async function waitForLeftovers(url) {
  const ask = () => fetch(`${url}/customers/1/orders`).then((response) => response.text());
  await Promise.all([ask(), ask(), ask()]);
}

export async function measureAllLevels(url) {
  console.log('Warming up...');
  await runLevel(url, WARM_UP.connections, WARM_UP.seconds);
  const levels = [];
  for (const connections of LEVELS) {
    await waitForLeftovers(url);
    console.log(`Testing with ${connections} connection(s) for ${SECONDS} seconds...`);
    levels.push(await runLevel(url, connections, SECONDS));
  }
  return levels;
}
