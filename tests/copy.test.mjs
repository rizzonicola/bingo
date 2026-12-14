import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ROOT = new URL('../', import.meta.url);
const DICTIONARIES = ['assets/app.js', 'assets/cartelle.js', 'assets/copy.js'];
const PAGES = ['index.html', 'cards.html'];

function read(relativePath) {
  return readFile(new URL(relativePath, ROOT), 'utf8');
}

// Top-level keys sit at six spaces inside each `xx: { ... }` block.
function dictionaryKeys(source, lang) {
  const keys = new Set();
  let inside = false;
  for (const line of source.split('\n')) {
    if (!inside) {
      if (line === `    ${lang}: {`) inside = true;
      continue;
    }
    if (/^    \},?$/.test(line)) break;
    const match = line.match(/^      ([a-zA-Z][a-zA-Z0-9]*):/);
    if (match) keys.add(match[1]);
  }
  return keys;
}

function htmlKeys(source) {
  return new Set([...source.matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)].map(match => match[1]));
}

test('every dictionary has the same keys in it, en, and fr', async () => {
  for (const path of DICTIONARIES) {
    const source = await read(path);
    const it = dictionaryKeys(source, 'it');
    assert.ok(it.size > 0, `${path} has no Italian keys`);
    assert.deepEqual([...dictionaryKeys(source, 'en')].sort(), [...it].sort(), `${path} en parity`);
    assert.deepEqual([...dictionaryKeys(source, 'fr')].sort(), [...it].sort(), `${path} fr parity`);
  }
});

test('every data-i18n key on a page exists in a shipped dictionary', async () => {
  const known = new Set();
  for (const path of DICTIONARIES) {
    for (const key of dictionaryKeys(await read(path), 'it')) known.add(key);
  }
  for (const page of PAGES) {
    const used = htmlKeys(await read(page));
    assert.ok(used.size > 0, `${page} has no data-i18n keys`);
    for (const key of used) assert.ok(known.has(key), `${page} uses missing key ${key}`);
  }
});
