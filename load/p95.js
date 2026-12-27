// Finds p95: 95 of 100 requests are faster than this. Slide 5.
// Sort the response times and pick the one 95% of the way up.
export function p95(times) {
  if (times.length === 0) return null;
  const sorted = [...times].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
}
