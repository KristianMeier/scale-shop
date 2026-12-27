// Reads and writes results.json. Slide 15.
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../results.json', import.meta.url);
const NAMES = ['Before any change', 'Database', 'Caching', 'Background jobs', 'Three copies'];

export async function readResults() {
  return JSON.parse(await readFile(FILE, 'utf8'));
}

// Replaces the old numbers for this step and keeps the other steps.
export async function saveResult(step, levels) {
  const others = (await readResults()).filter((result) => result.step !== step);
  const result = { step, name: NAMES[step - 1], measuredAt: new Date().toISOString(), levels };
  const all = [...others, result].sort((a, b) => a.step - b.step);
  await writeFile(FILE, `${JSON.stringify(all, null, 2)}\n`);
  return all;
}
