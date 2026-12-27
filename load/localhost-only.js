// Safety check: the load test may only hit this computer. Slide 4.
// Sending this much traffic to someone else's site can take it down.
const ALLOWED = ['localhost', '127.0.0.1', '[::1]'];

export function assertLocalhost(url) {
  const { hostname } = new URL(url);
  if (!ALLOWED.includes(hostname)) {
    throw new Error(`The load test may only run against localhost, not ${hostname}`);
  }
  return url;
}
