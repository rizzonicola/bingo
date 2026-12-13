import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/core.js';

const Cards = globalThis.BingoCards;

function seeded(seed) {
  return max => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % max;
  };
}

const COLUMN_RANGES = [
  [1, 9], [10, 19], [20, 29], [30, 39], [40, 49],
  [50, 59], [60, 69], [70, 79], [80, 90],
];

test('generates 100 valid, unique cards', () => {
  const cards = Cards.generate(100);
  assert.equal(cards.length, 100);
  const signatures = new Set();
  for (const card of cards) {
    assert.equal(Cards.validateCard(card), true);
    const signature = Cards.gridSignature(card);
    assert.equal(signatures.has(signature), false);
    signatures.add(signature);

    for (const row of card) {
      assert.equal(row.filter(value => value !== null).length, 5);
    }
    for (let column = 0; column < 9; column += 1) {
      const values = card.map(row => row[column]).filter(value => value !== null);
      assert.ok(values.length >= 1 && values.length <= 3);
      const [start, end] = COLUMN_RANGES[column];
      for (const value of values) assert.ok(value >= start && value <= end);
      assert.deepEqual(values, [...values].sort((a, b) => a - b));
    }
    const numbers = card.flat().filter(value => value !== null);
    assert.equal(numbers.length, 15);
    assert.equal(new Set(numbers).size, 15);
  }
});

test('validation rejects 10 in the first column and descending columns', () => {
  const card = Cards.generate(12, seeded(11)).find(candidate => !candidate.flat().includes(10));
  assert.ok(card, 'a card without 10');

  const wrongRange = card.map(row => row.slice());
  wrongRange[0][0] = 10;
  assert.equal(Cards.validateCard(wrongRange), false);

  const descending = card.map(row => row.slice());
  const column = descending[0].findIndex((value, index) =>
    value !== null && descending[1][index] !== null);
  [descending[0][column], descending[1][column]] = [descending[1][column], descending[0][column]];
  assert.equal(Cards.validateCard(descending), false);
});

test('is deterministic with a seeded random source', () => {
  const first = Cards.generate(12, seeded(42));
  const second = Cards.generate(12, seeded(42));
  assert.deepEqual(first, second);
});

test('seeded random is deterministic and bounded', () => {
  const sequence = source => Array.from({ length: 6 }, () => source(90));
  assert.deepEqual(sequence(Cards.seededRandom('1234abcd')), sequence(Cards.seededRandom('1234abcd')));
  assert.notDeepEqual(sequence(Cards.seededRandom('1234abcd')), sequence(Cards.seededRandom('1234abce')));
  assert.throws(() => Cards.seededRandom('nope'), /Invalid seed/);
  assert.throws(() => Cards.seededRandom('1234ABCD'), /Invalid seed/);
});

test('creates eight-character lowercase hex seeds', () => {
  for (let i = 0; i < 20; i += 1) {
    assert.match(Cards.createSeed(), /^[0-9a-f]{8}$/);
  }
});

test('builds and parses a deck code', () => {
  const deck = Cards.generate(3, Cards.seededRandom('1234abcd'));
  const checksum = Cards.deckChecksum(deck);
  const code = Cards.deckCode('1234abcd', deck);
  assert.equal(code, `1234abcd-3-${checksum}`);
  assert.deepEqual(Cards.parseDeckCode(code), { seed: '1234abcd', count: 3, checksum });
  assert.deepEqual(Cards.parseDeckCode(` ${code.toUpperCase()} `), { seed: '1234abcd', count: 3, checksum });
  assert.equal(Cards.parseDeckCode('nope'), null);
  assert.equal(Cards.parseDeckCode('1234abcd-0-00000000'), null);
  assert.equal(Cards.parseDeckCode('1234abcd-5001-00000000'), null);
  assert.equal(Cards.parseDeckCode('1234abcd-3-nope'), null);
});

test('validates whole decks and rejects duplicates', () => {
  const deck = Cards.generate(3, Cards.seededRandom('1234abcd'));
  assert.equal(Cards.validateDeck(deck), true);
  assert.equal(Cards.validateDeck([deck[0]]), true);
  assert.equal(Cards.validateDeck([deck[0], deck[0]]), false);
  assert.equal(Cards.validateDeck([]), false);
  assert.equal(Cards.validateDeck(new Array(Cards.MAX_CARDS + 1).fill(deck[0])), false);

  const broken = deck[0].map(row => row.slice());
  broken[0][0] = 10;
  assert.equal(Cards.validateDeck([broken]), false);
});

test('the first cards do not change when the deck grows', () => {
  const ten = Cards.generate(10, Cards.seededRandom('deadbeef'));
  const twoHundred = Cards.generate(200, Cards.seededRandom('deadbeef'));
  for (let index = 0; index < ten.length; index += 1) {
    assert.equal(Cards.gridSignature(ten[index]), Cards.gridSignature(twoHundred[index]));
  }
});

test('pins the v1 generator and checksum for a known seed', () => {
  const deck = Cards.generate(2, Cards.seededRandom('00000001'));
  assert.equal(Cards.gridSignature(deck[0]), ',12,20,35,,,,78,84|8,17,22,,,58,,,86|,,25,,42,,63,79,87');
  assert.equal(Cards.deckChecksum(deck), 'd720be54');
});

test('generates the maximum deck with unique cards', () => {
  const deck = Cards.generate(Cards.MAX_CARDS, Cards.seededRandom('00000000'));
  assert.equal(deck.length, Cards.MAX_CARDS);
  assert.equal(new Set(deck.map(Cards.gridSignature)).size, Cards.MAX_CARDS);
  assert.equal(deck.every(Cards.validateCard), true);
});

test('rejects invalid random sources and deck codes', () => {
  assert.throws(() => Cards.generate(1, () => 9), /Random source/);
  assert.throws(() => Cards.deckCode('nope', []), /Invalid deck/);
  assert.throws(() => Cards.deckCode('1234abcd', []), /Invalid deck/);
});

test('caps decks at 5000 cards', () => {
  assert.equal(Cards.MAX_CARDS, 5000);
  for (const count of [0, 5001, -1, 1.5, NaN]) {
    assert.throws(() => Cards.generate(count), RangeError);
  }
});

test('generateAsync matches the synchronous deck for the same seed', async () => {
  const sync = Cards.generate(12, seeded(42));
  const asyncCards = await Cards.generateAsync(12, { batchSize: 5, random: seeded(42) });
  assert.deepEqual(asyncCards, sync);

  const signatures = new Set(asyncCards.map(Cards.gridSignature));
  assert.equal(signatures.size, asyncCards.length);
});

test('generateAsync reports progress and yields between batches', async () => {
  let ticked = false;
  setTimeout(() => { ticked = true; }, 0);
  const progress = [];
  const cards = await Cards.generateAsync(7, {
    batchSize: 3,
    random: seeded(5),
    onProgress: (done, total) => progress.push([done, total]),
  });

  assert.equal(cards.length, 7);
  assert.equal(cards.every(Cards.validateCard), true);
  assert.equal(ticked, true);
  assert.deepEqual(progress, [[3, 7], [6, 7], [7, 7]]);
});

test('generateAsync rejects counts outside the cap', async () => {
  await assert.rejects(() => Cards.generateAsync(0), RangeError);
  await assert.rejects(() => Cards.generateAsync(Cards.MAX_CARDS + 1), RangeError);
});

test('validates card structure and rejects malformed grids', () => {
  const [card] = Cards.generate(1, seeded(7));
  assert.equal(Cards.validateCard(card), true);
  assert.equal(Cards.validateCard(null), false);
  assert.equal(Cards.validateCard(card.slice(0, 2)), false);

  const duplicate = card.map(row => row.slice());
  const first = duplicate[0].findIndex(value => value !== null);
  const second = duplicate[1].findIndex(value => value !== null);
  duplicate[1][second] = duplicate[0][first];
  assert.equal(Cards.validateCard(duplicate), false);

  const unsorted = card.map(row => row.slice());
  let a = unsorted[0].findIndex(value => value !== null);
  let b = unsorted[0].findIndex((value, index) => value !== null && index > a);
  if (b !== -1) {
    [unsorted[0][a], unsorted[0][b]] = [unsorted[0][b], unsorted[0][a]];
    assert.equal(Cards.validateCard(unsorted), false);
  }

  const wrongColumn = card.map(row => row.slice());
  const column = wrongColumn[0].findIndex(value => value !== null);
  const row = wrongColumn.findIndex(values => values[column] !== null);
  wrongColumn[row][column] = column === 0 ? 10 : 1;
  assert.equal(Cards.validateCard(wrongColumn), false);
});
