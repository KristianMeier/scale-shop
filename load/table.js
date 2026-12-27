// Prints the results as a table, like slide 15. The biggest test comes first.
export function formatTable(results, connections) {
  const rows = results.map((result) => {
    const level = result.levels.find((one) => one.connections === connections);
    return [
      `${result.step}. ${result.name}`,
      String(level?.requestsPerSecond ?? '-'),
      level?.p95Ms == null ? '-' : `${level.p95Ms} ms`,
      String(level?.errors ?? '-'),
    ];
  });
  const lines = [['After step', 'Requests/s', 'p95', 'Errors'], ...rows]
    .map(([name, ...numbers]) => name.padEnd(24) + numbers.map((n) => n.padStart(12)).join(''));
  return [`\n${connections} connection(s)`, ...lines].join('\n');
}

export function printTables(results) {
  for (const connections of [1000, 100, 1]) console.log(formatTable(results, connections));
}
