import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import '../assets/core.js';
import '../assets/prizes.js';
import '../assets/player-state.js';

const Cards = globalThis.BingoCards;
const Player = globalThis.BingoPlayer;
const CODE = 'deadbeef-3-00000000';
const GRID = Cards.generate(1, Cards.seededRandom('deadbeef'))[0];
const NUMBERS = GRID.flat().filter(value => value !== null);
const NOW = 1_700_000_000_000;
const TTL_MS = Player.RETENTION_DAYS * 24 * 60 * 60 * 1000;

test('toggle adds, removes, and sorts marks', () => {
  assert.deepEqual(Player.toggle([], 42), [42]);
  assert.deepEqual(Player.toggle([42], 7), [7, 42]);
  assert.deepEqual(Player.toggle([7, 42], 42), [7]);
});

test('progress counts rows, cinquine, and bingo', () => {
  const empty = Player.progress(GRID, []);
  assert.deepEqual(empty.rows, [0, 0, 0]);
  assert.equal(empty.total, 0);
  assert.equal(empty.possible, 15);
  assert.equal(empty.bingo, false);

  const firstRow = GRID[0].filter(value => value !== null);
  const line = Player.progress(GRID, firstRow);
  assert.deepEqual(line.rows, [5, 0, 0]);
  assert.deepEqual(line.cinquine, [1]);
  assert.equal(line.bingo, false);

  const bingo = Player.progress(GRID, NUMBERS);
  assert.deepEqual(bingo.rows, [5, 5, 5]);
  assert.deepEqual(bingo.cinquine, [1, 2, 3]);
  assert.equal(bingo.bingo, true);

  const partial = Player.progress(GRID, [NUMBERS[0], NUMBERS[0], null, 'x', 999]);
  assert.equal(partial.total, 1);
});

test('tiers reports the highest milestone and its rows', () => {
  const row = GRID[0].filter(value => value !== null);
  const secondRow = GRID[1].filter(value => value !== null);

  const empty = Player.tiers(GRID, []);
  assert.equal(empty.highest, '');
  assert.deepEqual(empty.ambo, []);
  assert.deepEqual(empty.cinquina, []);
  assert.equal(empty.bingo, false);
  assert.deepEqual(empty.rows, [0, 0, 0]);
  assert.equal(empty.total, 0);
  assert.equal(empty.possible, 15);

  assert.equal(Player.tiers(GRID, row.slice(0, 2)).highest, 'ambo');
  assert.equal(Player.tiers(GRID, row.slice(0, 3)).highest, 'terna');
  assert.equal(Player.tiers(GRID, row.slice(0, 4)).highest, 'quaterna');
  assert.equal(Player.tiers(GRID, row).highest, 'cinquina');
  assert.deepEqual(Player.tiers(GRID, secondRow.slice(0, 2)).ambo, [2]);

  const full = Player.tiers(GRID, NUMBERS);
  assert.deepEqual(full.cinquina, [1, 2, 3]);
  assert.equal(full.bingo, true);
  assert.equal(full.highest, 'bingo');
});

test('load reads marks for the card and drops holes and junk', () => {
  const store = Player.save({}, CODE, 2, GRID, [NUMBERS[0], 999, null, NUMBERS[1], NUMBERS[0]], NOW);
  assert.deepEqual(Player.load(store, CODE, 2, GRID, NOW), [NUMBERS[0], NUMBERS[1]].sort((a, b) => a - b));
  assert.deepEqual(Player.load(store, CODE, 3, GRID, NOW), []);
});

test('load ignores expired and far-future entries', () => {
  const marks = [NUMBERS[0]];
  const fresh = Player.save({}, CODE, 1, GRID, marks, NOW);
  assert.deepEqual(Player.load(fresh, CODE, 1, GRID, NOW), marks);

  const expired = Player.save({}, CODE, 1, GRID, marks, NOW - TTL_MS - 1);
  assert.deepEqual(Player.load(expired, CODE, 1, GRID, NOW), []);

  const future = Player.save({}, CODE, 1, GRID, marks, NOW + 60001);
  assert.deepEqual(Player.load(future, CODE, 1, GRID, NOW), []);
});

test('save stores marks and removes empty entries', () => {
  const saved = Player.save({}, CODE, 1, GRID, [NUMBERS[0], 999], NOW);
  assert.deepEqual(Player.load(saved, CODE, 1, GRID, NOW), [NUMBERS[0]]);

  const renewed = Player.save(saved, CODE, 1, GRID, [NUMBERS[1]], NOW + 1000);
  assert.deepEqual(Player.load(renewed, CODE, 1, GRID, NOW + 1000), [NUMBERS[1]]);

  const cleared = Player.save(renewed, CODE, 1, GRID, [], NOW + 2000);
  assert.deepEqual(cleared, {});
});

test('prune keeps the newest entries and caps the store', () => {
  let store = {};
  for (let index = 0; index < Player.MAX_ENTRIES + 3; index += 1) {
    store = Player.save(store, CODE, index + 1, GRID, [NUMBERS[0]], NOW - index * 1000);
  }

  const pruned = Player.prune(store, NOW);
  assert.equal(Object.keys(pruned).length, Player.MAX_ENTRIES);
  assert.deepEqual(Player.load(pruned, CODE, 1, GRID, NOW), [NUMBERS[0]]);
  assert.deepEqual(Player.load(pruned, CODE, Player.MAX_ENTRIES + 1, GRID, NOW), []);
});

test('player chips cover the tier vocabulary', () => {
  const html = readFileSync(new URL('../cards.html', import.meta.url), 'utf8');
  const chips = [...html.matchAll(/data-tier="([^"]+)"/g)].map(match => match[1]).sort();
  const tiers = Object.keys(Player.tiers(GRID, []))
    .filter(key => !['highest', 'rows', 'total', 'possible'].includes(key))
    .sort();
  assert.deepEqual(chips, tiers);
});
