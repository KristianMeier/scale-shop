// "npm run load:all": measure, change one thing, measure again. Slides 3 and 15.
import { switchToStep } from '../scripts/step.js';
import { loadTestCurrentStep } from './run.js';
import { printTables } from './table.js';

let results = [];
for (const step of [1, 2, 3, 4, 5]) {
  await switchToStep(step);
  results = await loadTestCurrentStep();
}
printTables(results);
