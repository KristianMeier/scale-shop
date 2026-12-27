// "npm run load": tests the step that is running now. Slides 4 and 5.
import { assertLocalhost } from './localhost-only.js';
import { measureAllLevels } from './measure.js';
import { saveResult } from './results-file.js';
import { printTables } from './table.js';

export const SHOP_URL = assertLocalhost(process.env.SHOP_URL ?? 'http://127.0.0.1:8080');

export async function loadTestCurrentStep() {
  const { step } = await (await fetch(`${SHOP_URL}/health`)).json();
  console.log(`\nLoad test of step ${step}`);
  return saveResult(step, await measureAllLevels(SHOP_URL));
}

if (import.meta.main) printTables(await loadTestCurrentStep());
