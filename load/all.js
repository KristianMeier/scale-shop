// "npm run load:all": measure, change one thing, measure again. Slides 3 and 15.
import { loadTestStep } from './run.js';
import { printTables } from './table.js';

let results = [];
for (const step of [1, 2, 3, 4, 5]) results = await loadTestStep(step);
printTables(results);
