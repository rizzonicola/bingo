import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import '../assets/theme.js';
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
  assert.deepEqual(
    Common.DRAW_PACES,
    Array.from({ length: 18 }, (_, index) => 300 + index * 100)
  );
  assert.ok(Common.DEFAULT_PACE_MS > Common.DRAW_PACES[0]);
  assert.ok(Common.DRAW_PACES.includes(Common.DEFAULT_PACE_MS));
  assert.deepEqual(Common.PACE_TICKS, [300, 500, 1000, 1500, 2000]);
  assert.ok(Common.PACE_TICKS.every(tick => Common.DRAW_PACES.includes(tick)));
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
    store.set(Common.PREFS_KEY, JSON.stringify({ pace: 700 }));
    assert.equal(Common.loadPrefs().pace, 700);
    store.set(Common.PREFS_KEY, JSON.stringify({ pace: 2000 }));
    assert.equal(Common.loadPrefs().pace, 2000);
    store.set(Common.PREFS_KEY, JSON.stringify({ pace: 850 }));
    assert.equal(Common.loadPrefs().pace, 500);
  } finally {
    delete globalThis.localStorage;
  }
});

test('loadPrefs defaults the interface theme to Crema', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key),
  };
  try {
    assert.equal(Common.loadPrefs().theme, 'christmas-light');
    store.set(Common.PREFS_KEY, JSON.stringify({ theme: 'system' }));
    assert.equal(Common.loadPrefs().theme, 'system');
    store.set(Common.PREFS_KEY, JSON.stringify({ theme: 'dark' }));
    assert.equal(Common.loadPrefs().theme, 'dark');
    store.set(Common.PREFS_KEY, JSON.stringify({ theme: 'nope' }));
    assert.equal(Common.loadPrefs().theme, 'christmas-light');
  } finally {
    delete globalThis.localStorage;
  }
});

test('formats pace values in the active language', () => {
  assert.equal(Common.formatPace(500, 'it'), '0,5 s');
  assert.equal(Common.formatPace(700, 'en'), '0.7 s');
  assert.equal(Common.formatPace(1500, 'fr'), '1,5 s');
});

test('pace sliders on both pages match DRAW_PACES', async () => {
  for (const page of ['index.html', 'cards.html']) {
    const source = await readFile(new URL(page, ROOT), 'utf8');
    const match = source.match(/<input[^>]*name="pace"[^>]*>/);
    assert.ok(match, `${page} has no pace input`);
    const input = match[0];
    assert.match(input, /type="range"/, page);
    const attr = name => Number((input.match(new RegExp(`${name}="(\\d+)"`)) || [])[1]);
    assert.equal(attr('min'), Common.DRAW_PACES[0], page);
    assert.equal(attr('max'), Common.DRAW_PACES.at(-1), page);
    assert.equal(attr('step'), Common.DRAW_PACES[1] - Common.DRAW_PACES[0], page);
    assert.equal(attr('value'), Common.DEFAULT_PACE_MS, page);
    assert.equal((source.match(/name="pace"/g) || []).length, 1, page);
    assert.match(source, /id="pace-scale"/, page);
  }
});
