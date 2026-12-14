import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import '../assets/common.js';

const Common = globalThis.BingoCommon;
const ROOT = new URL('../', import.meta.url);

function fakeButton() {
  const attributes = new Map();
  const classes = new Set();
  const styles = new Map();
  return {
    attributes,
    classes,
    styles,
    style: { setProperty: (name, value) => styles.set(name, value) },
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: name => attributes.delete(name),
    classList: {
      toggle: (name, force) => {
        if (force) classes.add(name);
        else classes.delete(name);
      },
    },
  };
}

test('createDrawCooldown drives ARIA, class, label, and timer', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const button = fakeButton();
  const label = { textContent: '' };
  assert.equal(Common.DEFAULT_PACE_MS, 500);
  assert.deepEqual(Common.DRAW_PACES, [500, 1000, 2000]);
  const cooldown = Common.createDrawCooldown({
    button,
    label,
    duration: Common.DEFAULT_PACE_MS,
    text: active => (active ? 'wait' : 'draw'),
  });

  assert.equal(button.styles.get('--draw-cooldown'), '500ms');
  assert.equal(cooldown.active(), false);

  cooldown.start();
  assert.equal(cooldown.active(), true);
  assert.equal(button.attributes.get('aria-disabled'), 'true');
  assert.equal(button.classes.has('is-cooling'), true);
  assert.equal(label.textContent, 'wait');

  t.mock.timers.tick(250);
  cooldown.start();
  t.mock.timers.tick(250);
  assert.equal(cooldown.active(), true);

  t.mock.timers.tick(250);
  assert.equal(cooldown.active(), false);
  assert.equal(button.attributes.has('aria-disabled'), false);
  assert.equal(button.classes.has('is-cooling'), false);
  assert.equal(label.textContent, 'draw');

  cooldown.setDuration(2000);
  assert.equal(button.styles.get('--draw-cooldown'), '2000ms');
  cooldown.start();
  t.mock.timers.tick(1999);
  assert.equal(cooldown.active(), true);
  t.mock.timers.tick(1);
  assert.equal(cooldown.active(), false);

  cooldown.clear();
  assert.equal(cooldown.active(), false);
});

test('loadPrefs accepts a known pace and falls back to half a second', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key),
  };
  try {
    assert.equal(Common.loadPrefs().pace, 500);
    store.set(Common.PREFS_KEY, JSON.stringify({ pace: 1000 }));
    assert.equal(Common.loadPrefs().pace, 1000);
    store.set(Common.PREFS_KEY, JSON.stringify({ pace: 2000 }));
    assert.equal(Common.loadPrefs().pace, 2000);
    store.set(Common.PREFS_KEY, JSON.stringify({ pace: 800 }));
    assert.equal(Common.loadPrefs().pace, 500);
  } finally {
    delete globalThis.localStorage;
  }
});

test('pace choices on both pages match DRAW_PACES', async () => {
  for (const page of ['index.html', 'cards.html']) {
    const source = await readFile(new URL(page, ROOT), 'utf8');
    const values = [...source.matchAll(/name="pace"[^>]*value="(\d+)"/g)].map(match => Number(match[1]));
    assert.deepEqual(values, Common.DRAW_PACES, page);
  }
});
