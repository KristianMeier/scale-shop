// Puts step 1 and step 5 next to each other: the shop before and after. Slides 2 and 14.
const LEVEL = 1000; // the hardest test

const ROWS = [
  ['Requests/s', 'requestsPerSecond', ''],
  ['p95', 'p95Ms', ' ms'],
  ['Errors', 'errors', ''],
];
const show = (value, unit) => (value == null ? '-' : `${value.toLocaleString('en-US')}${unit}`);

function row(doc, tag, texts) {
  const tr = doc.createElement('tr');
  texts.forEach((text, i) => {
    const cell = doc.createElement(tag);
    cell.textContent = text;
    if (i > 0) cell.className = 'number';
    tr.append(cell);
  });
  return tr;
}

// Returns nothing until both steps are measured, so we never compare with a guess.
export function beforeAfter(doc, results) {
  const levelOf = (step) => results.find((result) => result.step === step)
    ?.levels.find((level) => level.connections === LEVEL);
  const before = levelOf(1);
  const after = levelOf(5);
  if (!before || !after) return [];

  const title = doc.createElement('h3');
  title.textContent = `Before and after, with ${LEVEL.toLocaleString('en-US')} connections`;
  const table = doc.createElement('table');
  table.append(row(doc, 'th', ['', 'Before (step 1)', 'After (step 5)']));
  for (const [name, key, unit] of ROWS) {
    table.append(row(doc, 'td', [name, show(before[key], unit), show(after[key], unit)]));
  }
  return [title, table];
}
