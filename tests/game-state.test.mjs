import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/core.js';
import '../assets/prizes.js';
import '../assets/pdf.js';
import '../assets/theme.js';
import '../assets/common.js';
import '../assets/game-state.js';

const Cards = globalThis.BingoCards;
const Prizes = globalThis.BingoPrizes;
const State = globalThis.BingoGameState;
const SEED = '00000001';

function seeded(seed) {
  return max => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % max;
  };
}

const CARD = [
  [3, 12, null, 34, 41, null, null, null, 88],
  [null, 17, 20, null, null, 52, 63, 71, null],
  [8, null, 27, null, 49, 58, null, 79, null],
];

test('loadGame sanitizes drawn numbers, disabled cards, seen, and log', () => {
  const stored = {
    cards: [CARD],
    seed: SEED,
    printTheme: 'nope',
    printOrientation: 'nope',
    printLabel: '  Città  sera 01 ',
    drawn: [3, 12, 12, 91, '4'],
    disabled: [1, 1, 2],
    seen: { 1: { rows: [1, 0, 0], bingo: false } },
    log: [
      {
        number: 12,
        awards: [
          { card: 1, tier: 'ambo' },
          { card: 1, tier: 'ambo' },
          { card: 99, tier: 'ambo' },
          { card: 1, tier: 'nope' },
        ],
      },
      { number: 77, awards: [{ card: 1, tier: 'ambo' }] },
      'junk',
    ],
  };

  const game = State.loadGame(stored, 'classico');
  assert.equal(game.seed, SEED);
  assert.equal(game.printLang, 'it');
  assert.deepEqual(game.drawn, [3, 12, 4]);
  assert.deepEqual(game.disabled, [1]);
  assert.equal(game.printTheme, 'classico');
  assert.equal(game.printOrientation, 'horizontal');
  assert.equal(game.printLabel, 'Citta sera 01');
  assert.deepEqual(game.log, [{ number: 12, awards: [{ card: 1, tier: 'ambo' }] }]);
  assert.equal(game.seen[1].rows[0], 2);
  assert.equal(game.seen[1].bingo, false);
});

test('loadGame rejects duplicate or malformed cards', () => {
  assert.equal(State.loadGame({ cards: [CARD, CARD], seed: SEED }, 'classico'), null);

  const broken = CARD.map(row => row.slice());
  broken[0][0] = 10;
  assert.equal(State.loadGame({ cards: [broken], seed: SEED }, 'classico'), null);
  assert.equal(State.loadGame({ cards: [], seed: SEED }, 'classico'), null);
  assert.equal(State.loadGame({ cards: [CARD] }, 'classico'), null);
  assert.equal(State.loadGame(null, 'classico'), null);
});

test('loadGame accepts decks above the old cap and rejects decks above MAX_CARDS', () => {
  const deck = Cards.generate(101, seeded(3));
  assert.ok(State.loadGame({ cards: deck, seed: SEED, drawn: [] }, 'classico'));

  const beyond = new Array(Cards.MAX_CARDS + 1).fill(deck[0]);
  assert.equal(State.loadGame({ cards: beyond, seed: SEED, drawn: [] }, 'classico'), null);
});

test('createGame requires a seed and stores the print language', () => {
  assert.throws(() => State.createGame([CARD], 'classico'), /Invalid seed/);
  assert.throws(() => State.createGame([CARD], 'classico', 'nope'), /Invalid seed/);
  assert.throws(() => State.createGame([CARD, CARD], 'classico', SEED), /Invalid deck/);
  const game = State.createGame([CARD], 'classico', SEED, 'fr', ' SERA 01 ', 'vertical');
  assert.equal(game.seed, SEED);
  assert.equal(game.printLang, 'fr');
  assert.equal(game.printLabel, 'SERA 01');
  assert.equal(game.printOrientation, 'vertical');
  assert.equal(State.createGame([CARD], 'classico', SEED, 'nope').printLang, 'it');
  assert.equal(State.createGame([CARD], 'classico', SEED).printLabel, '');
  assert.equal(State.createGame([CARD], 'classico', SEED).printOrientation, 'horizontal');
  assert.equal(State.createGame([CARD], 'classico', SEED, 'it', '', 'nope').printOrientation, 'horizontal');
});

test('draw appends one log entry and claims each tier once', () => {
  const start = State.createGame([CARD], 'classico', SEED);
  const first = State.draw({ ...start, drawn: [3] }, 12);
  assert.deepEqual(first.awards, [{ card: 1, tier: 'ambo' }]);
  assert.deepEqual(first.game.drawn, [3, 12]);
  assert.deepEqual(first.game.log, [{ number: 12, awards: [{ card: 1, tier: 'ambo' }] }]);
  assert.deepEqual(start.drawn, []);

  const second = State.draw(first.game, 34);
  assert.deepEqual(second.awards, [{ card: 1, tier: 'terna' }]);
  assert.equal(second.game.log.length, 2);
  assert.equal(second.game.log[1].number, 34);
});

test('reset clears the game but keeps cards and disabled cards', () => {
  const played = {
    ...State.createGame([CARD], 'classico', SEED),
    drawn: [3, 12],
    disabled: [1],
    seen: { 1: { rows: [2, 0, 0], bingo: false } },
    log: [{ number: 12, awards: [{ card: 1, tier: 'ambo' }] }],
  };

  const game = State.reset(played);
  assert.deepEqual(game.drawn, []);
  assert.deepEqual(game.log, []);
  assert.deepEqual(game.disabled, [1]);
  assert.equal(game.cards, played.cards);
  assert.deepEqual(game.seen, Prizes.emptySeen(1));
  assert.deepEqual(played.drawn, [3, 12]);
});

test('toggleCard disables and re-enables a card, syncing seen on enable', () => {
  const start = {
    ...State.createGame([CARD], 'classico', SEED),
    drawn: [3],
    seen: Prizes.syncSeen(State.createGame([CARD], 'classico', SEED).seen, 1, CARD, new Set([3])),
  };

  const disabled = State.toggleCard(start, 1);
  assert.deepEqual(disabled.disabled, [1]);
  assert.deepEqual(start.disabled, []);

  const enabled = State.toggleCard(disabled, 1);
  assert.deepEqual(enabled.disabled, []);
  assert.equal(enabled.seen[1].rows[0], 1);
});

test('applyRange parses ranges, dashes, and junk', () => {
  const game = State.createGame(Cards.generate(30, seeded(42)), 'classico', SEED);
  const parse = text => State.applyRange(game, 'disable', text).numbers;
  assert.deepEqual(parse('8-10, 27'), [8, 9, 10, 27]);
  assert.deepEqual(parse(' 8 – 10 ,27 '), [8, 9, 10, 27]);
  assert.deepEqual(parse('8—10, 27'), [8, 9, 10, 27]);
  assert.deepEqual(parse('10-8'), []);
  assert.deepEqual(parse('5-3'), []);
  assert.deepEqual(parse('1-31'), []);
  assert.deepEqual(parse('0, 31, x'), []);
  assert.deepEqual(parse('30'), [30]);
  assert.deepEqual(parse(''), []);
  assert.deepEqual(parse('5, 5, 5-6'), [5, 6]);
});

test('loadGame keeps a claimed bingo across a reload', () => {
  const drawn = CARD.flat().filter(value => value !== null);
  const game = State.loadGame({
    cards: [CARD],
    seed: SEED,
    drawn,
    seen: { 1: { rows: [5, 5, 5], bingo: true } },
    log: [],
  }, 'classico');

  assert.equal(game.seen[1].bingo, true);
  assert.deepEqual(State.draw(game, 90).awards, []);
});

test('applyRange parses, disables, re-enables, and rejects invalid input', () => {
  const start = State.createGame(Cards.generate(5, seeded(42)), 'classico', SEED);

  const disabled = State.applyRange(start, 'disable', '2-3, 5');
  assert.deepEqual(disabled.numbers, [2, 3, 5]);
  assert.equal(disabled.changed, true);
  assert.deepEqual(disabled.game.disabled, [2, 3, 5]);

  const invalid = State.applyRange(start, 'disable', '0-2');
  assert.deepEqual(invalid.numbers, []);
  assert.equal(invalid.changed, false);
  assert.equal(invalid.game, start);

  const number = start.cards[1][0].find(value => value !== null);
  const drawn = {
    ...disabled.game,
    drawn: [number],
    seen: Prizes.syncSeen(disabled.game.seen, 2, start.cards[1], new Set([number])),
  };
  const enabled = State.applyRange(drawn, 'enable', '2-3');
  assert.deepEqual(enabled.game.disabled, [5]);
  assert.equal(enabled.game.seen[2].rows[0], 1);
});
