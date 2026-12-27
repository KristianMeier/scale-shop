// Connects the page to the shop: makes the buttons and fills in the results. Slides 5 and 15.
import { shopButtons, callShop } from './shop.js';
import { element, loadResults } from './results.js';

const KEEP = 8; // how many answers stay on the screen

function addCall(doc, list, call) {
  const row = element(doc, 'tr', undefined, call.ok ? '' : 'failed');
  row.append(
    element(doc, 'td', call.label),
    element(doc, 'td', call.text),
    element(doc, 'td', `${call.ms} ms`, 'number'),
    element(doc, 'td', call.copy),
  );
  list.prepend(row); // newest first
  while (list.children.length > KEEP) list.lastElementChild.remove();
}

async function showStep(node, fetchFn) {
  try {
    const { step } = await (await fetchFn('/health')).json();
    node.textContent = `The shop is running step ${step}`;
  } catch {
    node.textContent = 'The shop did not answer';
  }
}

export function start(doc, fetchFn) {
  const cartId = `web-${Math.floor(Math.random() * 1e9)}`; // a new cart for every page load
  const list = doc.getElementById('calls');
  doc.getElementById('buttons').append(...shopButtons(cartId).map((button) => {
    const node = element(doc, 'button', button.label);
    node.addEventListener('click', async () => {
      node.disabled = true; // until the answer is here
      addCall(doc, list, await callShop(fetchFn, button));
      node.disabled = false;
    });
    return node;
  }));
  showStep(doc.getElementById('step'), fetchFn);
  loadResults(doc, doc.getElementById('results'), fetchFn);
}

// Only in a browser. The tests call start() with a fake page.
if (typeof document !== 'undefined') start(document, (...args) => fetch(...args));
