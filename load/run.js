// "npm run load": tests the step that is running now. Slides 4 and 5.
import { assertLocalhost } from './localhost-only.js';
import { measureAllLevels } from './measure.js';
import { saveResult } from './results-file.js';
import { printTables } from './table.js';
import { switchToStep } from '../scripts/step.js';

export const SHOP_URL = assertLocalhost(process.env.SHOP_URL ?? 'http://127.0.0.1:8080');

// Restarts and cleans the shop first, so every test starts from the same place.
export async function loadTestStep(step) {
  await switchToStep(step);
  console.log(`\nLoad test of step ${step}`);
  return saveResult(step, await measureAllLevels(SHOP_URL));
}

if (import.meta.main) {
  const { step } = await (await fetch(`${SHOP_URL}/health`)).json();
  printTables(await loadTestStep(step));
}
