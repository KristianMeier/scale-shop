// Tests the web page with a fake page and a fake shop. Slides 5 and 15.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { shopButtons, callShop } from '../public/shop.js';
import { renderResults, loadResults } from '../public/results.js';
import { start } from '../public/app.js';

function fakeNode(tag) {
  const node = {
    tag, textContent: '', className: '', style: {}, children: [], listeners: {},
    append: (...nodes) => node.children.push(...nodes),
    prepend: (child) => node.children.unshift(child),
    replaceChildren: (...nodes) => { node.children = nodes; },
    addEventListener: (name, listener) => { node.listeners[name] = listener; },
    get lastElementChild() { return { remove: () => node.children.pop() }; },
  };
  return node;
}
function fakeDoc() {
  const ids = {};
  return { createElement: fakeNode, getElementById: (id) => (ids[id] ??= fakeNode(id)) };
}
const all = (node) => [node, ...node.children.flatMap(all)];
const texts = (node) => all(node).map((n) => n.textContent).filter(Boolean);
const bars = (node) => all(node).filter((n) => n.className.startsWith('bar'));
const answer = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'x-served-by': 'copy-2' } });

test('the buttons call the four endpoints', () => {
  const calls = shopButtons('abc').map((b) => `${b.options?.method ?? 'GET'} ${b.path}`);
  assert.deepEqual(calls, ['GET /customers/1/orders', 'GET /top-products',
    'POST /orders', 'POST /cart', 'GET /cart?cartId=abc']);
});

test('a call shows the time, the copy and a short answer', async () => {
  const items = [{ productId: 1, quantity: 2 }, { productId: 5, quantity: 1 }];
  const times = [100, 142.4];
  const call = await callShop(async () => answer({ items }), shopButtons('abc')[3], () => times.shift());
  assert.deepEqual(call,
    { label: 'Add to cart', ok: true, text: '3 in the cart', ms: 42, copy: 'copy-2' });
});

test('errors get a friendly message', async () => {
  const [orders] = shopButtons('abc');
  const bad = await callShop(async () => answer({ error: 'Unknown customer id' }, 400), orders);
  assert.equal(bad.text, 'Error 400: Unknown customer id');
  const page = await callShop(async () => new Response('<html>', { status: 502 }), orders);
  assert.deepEqual([page.ok, page.text, page.copy], [false, 'Error 502', '-']);
  const down = await callShop(async () => { throw new TypeError('fetch failed'); }, orders);
  assert.deepEqual([down.ok, down.text], [false, 'The shop did not answer']);
});

test('no results, or unreadable results, give a message and no numbers', async () => {
  const box = fakeNode('div');
  renderResults(fakeDoc(), box, []);
  assert.deepEqual(texts(box), ['No results yet. Run "npm run load", then reload this page.']);
  await loadResults(fakeDoc(), box, async () => new Response('not json'));
  assert.match(texts(box)[0], /Could not read the results/);
});

test('results: 1,000 connections first, bars, and a dash for what is missing', () => {
  const level = (connections, requestsPerSecond, p95Ms) =>
    ({ connections, requestsPerSecond, p95Ms, errors: 0 });
  const box = fakeNode('div');
  renderResults(fakeDoc(), box, [
    { step: 1, name: '<b>Before</b>', levels: [level(1, 5, 800), level(1000, 40, null)] },
    { step: 2, name: 'Database', levels: [level(1000, 80, 500)] },
  ]);
  const titles = all(box).filter((n) => n.tag === 'h3').map((n) => n.textContent.split(' ')[0]);
  assert.deepEqual(titles, ['1,000', '100', '1']);
  const [big, middle] = all(box).filter((n) => n.tag === 'table');
  // No bar for the missing p95.
  assert.deepEqual(bars(big).map((n) => n.style.width), ['50%', '100%', '100%']);
  assert.ok(texts(big).includes('-'));
  assert.ok(texts(big).includes('1. <b>Before</b>')); // shown as text, not as HTML
  assert.equal(bars(middle).length, 0);
});

test('the page makes buttons, and a click adds a row (newest first, at most 8)', async () => {
  const doc = fakeDoc();
  let orders = 0;
  start(doc, async (path) => {
    if (path === '/health') return answer({ step: 3 });
    if (path === '/results.json') return answer([]);
    return answer({ id: ++orders }, 201);
  });
  const button = doc.getElementById('buttons').children[2];
  for (let i = 0; i < 9; i++) await button.listeners.click();
  const rows = doc.getElementById('calls').children;
  assert.equal(rows.length, 8);
  assert.equal(rows[0].children[1].textContent, 'Order 9 saved');
  assert.equal(button.disabled, false);
  assert.equal(doc.getElementById('step').textContent, 'The shop is running step 3');
});

test('the page never uses innerHTML', async () => {
  const folder = new URL('../public/', import.meta.url);
  for (const file of await readdir(folder)) {
    assert.doesNotMatch(await readFile(new URL(file, folder), 'utf8'), /innerHTML/, file);
  }
});
