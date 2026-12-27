// Draws the load test results: one table with bars per number of connections. Slide 15.
import { beforeAfter } from './before-after.js';

const LEVELS = [1000, 100, 1]; // the biggest test comes first
const EMPTY = 'No results yet. Run "npm run load", then reload this page.';

export function element(doc, tag, text, className) {
  const node = doc.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

const show = (value, unit = '') => (value == null ? '-' : `${value.toLocaleString('en-US')}${unit}`);

// A number with a bar under it. The biggest number in the table gets a full bar.
function measureCell(doc, value, biggest, unit, barClass) {
  const cell = element(doc, 'td', undefined, 'number measure');
  cell.append(element(doc, 'div', show(value, unit)));
  if (value != null && biggest > 0) {
    const bar = element(doc, 'div', undefined, barClass);
    bar.style.width = `${(value / biggest) * 100}%`;
    cell.append(bar);
  }
  return cell;
}

function levelTable(doc, results, connections) {
  const levels = results.map((result) => result.levels.find((l) => l.connections === connections));
  const biggest = (key) => Math.max(0, ...levels.map((level) => level?.[key] ?? 0));
  const head = element(doc, 'tr');
  head.append(
    element(doc, 'th', 'After step'),
    element(doc, 'th', 'Requests/s', 'number'),
    element(doc, 'th', 'p95', 'number'),
    element(doc, 'th', 'Errors', 'number'),
  );
  const table = element(doc, 'table');
  table.append(head);
  results.forEach((result, i) => {
    const level = levels[i];
    const row = element(doc, 'tr');
    row.append(
      element(doc, 'td', `${result.step}. ${result.name}`),
      measureCell(doc, level?.requestsPerSecond, biggest('requestsPerSecond'), '', 'bar'),
      measureCell(doc, level?.p95Ms, biggest('p95Ms'), ' ms', 'bar time'),
      element(doc, 'td', show(level?.errors), 'number'),
    );
    table.append(row);
  });
  return table;
}

export function renderResults(doc, container, results) {
  if (results.length === 0) return container.replaceChildren(element(doc, 'p', EMPTY));
  const summary = beforeAfter(doc, results);
  container.replaceChildren(...summary, ...LEVELS.flatMap((connections) => {
    const word = connections === 1 ? 'connection' : 'connections';
    const title = `${show(connections)} ${word} at the same time`;
    return [element(doc, 'h3', title), levelTable(doc, results, connections)];
  }));
}

export async function loadResults(doc, container, fetchFn) {
  try {
    const response = await fetchFn('/results.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    renderResults(doc, container, await response.json());
  } catch {
    const text = 'Could not read the results. Reload the page to try again.';
    container.replaceChildren(element(doc, 'p', text, 'failed'));
  }
}
