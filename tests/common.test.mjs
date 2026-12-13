import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/common.js';

const Common = globalThis.BingoCommon;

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
  const cooldown = Common.createDrawCooldown({
    button,
    label,
    duration: 2400,
    text: active => (active ? 'wait' : 'draw'),
  });

  assert.equal(button.styles.get('--draw-cooldown'), '2400ms');
  assert.equal(cooldown.active(), false);

  cooldown.start();
  assert.equal(cooldown.active(), true);
  assert.equal(button.attributes.get('aria-disabled'), 'true');
  assert.equal(button.classes.has('is-cooling'), true);
  assert.equal(label.textContent, 'wait');

  t.mock.timers.tick(1200);
  cooldown.start();
  t.mock.timers.tick(1200);
  assert.equal(cooldown.active(), true);

  t.mock.timers.tick(1200);
  assert.equal(cooldown.active(), false);
  assert.equal(button.attributes.has('aria-disabled'), false);
  assert.equal(button.classes.has('is-cooling'), false);
  assert.equal(label.textContent, 'draw');

  cooldown.clear();
  assert.equal(cooldown.active(), false);
});
