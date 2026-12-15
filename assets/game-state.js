(function (root) {
  'use strict';

  const Cards = root.BingoCards;
  const Prizes = root.BingoPrizes;
  // Pdf supplies the print-theme and label vocabulary: load it before this module.
  const Pdf = root.BingoPdf;
  const { TOTAL, LANGUAGES } = root.BingoCommon;

  function createGame(cards, printTheme, seed, printLang = 'it', printLabel = '', printOrientation = Pdf.DEFAULT_ORIENTATION) {
    if (!Cards.isSeed(seed)) throw new Error('Invalid seed.');
    if (!Cards.validateDeck(cards)) throw new Error('Invalid deck.');
    return {
      cards,
      printTheme,
      seed,
      printLang: LANGUAGES.includes(printLang) ? printLang : 'it',
      printLabel: Pdf.cleanLabel(printLabel),
      printOrientation: Pdf.resolveOrientation(printOrientation),
      drawn: [],
      disabled: [],
      seen: Prizes.emptySeen(cards.length),
      log: [],
    };
  }

  function loadGame(stored, defaultTheme) {
    // Structure is checked here; seed-to-cards is verified when a PDF is built or parsed, or a code is loaded.
    if (!stored || !Cards.isSeed(stored.seed) || !Cards.validateDeck(stored.cards)) return null;

    const drawn = sanitizeDrawn(stored.drawn);
    const drawnSet = new Set(drawn);
    const disabled = sanitizeDisabled(stored.disabled, stored.cards.length);
    const storedSeen = stored.seen && typeof stored.seen === 'object' ? stored.seen : {};
    let seen = Prizes.emptySeen(stored.cards.length);
    for (let index = 0; index < stored.cards.length; index += 1) {
      const number = index + 1;
      const raw = storedSeen[number];
      if (raw && typeof raw === 'object') {
        seen[number] = { rows: raw.rows, bingo: raw.bingo === true };
      }
      seen = Prizes.syncSeen(seen, number, stored.cards[index], drawnSet);
    }

    return {
      cards: stored.cards,
      printTheme: Pdf.THEME_IDS.includes(stored.printTheme) ? stored.printTheme : defaultTheme,
      seed: stored.seed,
      printLang: LANGUAGES.includes(stored.printLang) ? stored.printLang : 'it',
      printLabel: Pdf.cleanLabel(stored.printLabel),
      printOrientation: Pdf.resolveOrientation(stored.printOrientation),
      drawn,
      disabled,
      seen,
      log: sanitizeLog(stored.log, drawn, stored.cards.length),
    };
  }

  function draw(game, number) {
    const drawn = [...game.drawn, number];
    const result = Prizes.detect({
      cards: game.cards,
      drawnSet: new Set(drawn),
      disabled: game.disabled,
      seen: game.seen,
      claimed: claimedTiers(game.log),
    });

    let next = { ...game, drawn, seen: result.seen };
    if (result.awards.length) {
      next = { ...next, log: [...next.log, { number, awards: result.awards }] };
    }
    return { game: next, awards: result.awards };
  }

  function reset(game) {
    return {
      ...game,
      drawn: [],
      log: [],
      seen: Prizes.emptySeen(game.cards.length),
    };
  }

  function toggleCard(game, number) {
    const off = new Set(game.disabled);
    let enabled = false;
    if (off.has(number)) {
      off.delete(number);
      enabled = true;
    } else {
      off.add(number);
    }

    let next = { ...game, disabled: [...off].sort((a, b) => a - b) };
    if (enabled) {
      next = {
        ...next,
        seen: Prizes.syncSeen(next.seen, number, next.cards[number - 1], new Set(next.drawn)),
      };
    }
    return next;
  }

  // Input format for disabling cards, e.g. "8-20, 27".
  function parseRanges(text, limit) {
    const found = new Set();
    const parts = String(text == null ? '' : text).split(',');

    for (const part of parts) {
      const token = part.trim().replace(/[\u2013\u2014]/g, '-');
      if (!token) continue;
      const match = token.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      if (!match) continue;
      const start = Number(match[1]);
      const end = match[2] === undefined ? start : Number(match[2]);
      if (start > end || start < 1 || end > limit) continue;
      for (let n = start; n <= end; n += 1) found.add(n);
    }

    return [...found].sort((a, b) => a - b);
  }

  function applyRange(game, mode, text) {
    const numbers = parseRanges(text, game.cards.length);
    if (!numbers.length) return { game, changed: false, numbers };

    const off = new Set(game.disabled);
    let next = game;
    let changed = false;
    for (const number of numbers) {
      if (mode === 'disable') {
        if (!off.has(number)) {
          off.add(number);
          changed = true;
        }
      } else if (off.has(number)) {
        off.delete(number);
        next = {
          ...next,
          seen: Prizes.syncSeen(next.seen, number, next.cards[number - 1], new Set(next.drawn)),
        };
        changed = true;
      }
    }

    if (changed) next = { ...next, disabled: [...off].sort((a, b) => a - b) };
    return { game: next, changed, numbers };
  }

  function claimedTiers(log) {
    const tiers = new Set();
    for (const entry of log) {
      for (const award of entry.awards) tiers.add(award.tier);
    }
    return tiers;
  }

  function sanitizeDrawn(values) {
    const seen = new Set();
    const valid = [];
    if (!Array.isArray(values)) return valid;
    for (const value of values) {
      const number = Number(value);
      if (Number.isInteger(number) && number >= 1 && number <= TOTAL && !seen.has(number)) {
        seen.add(number);
        valid.push(number);
      }
    }
    return valid;
  }

  function sanitizeDisabled(values, count) {
    const seen = new Set();
    if (!Array.isArray(values)) return [];
    for (const value of values) {
      const number = Number(value);
      if (Number.isInteger(number) && number >= 1 && number <= count) seen.add(number);
    }
    return [...seen].sort((a, b) => a - b);
  }

  function sanitizeLog(values, drawn, count) {
    const drawnSet = new Set(drawn);
    const tiers = new Set([...Prizes.TIERS, 'bingo']);
    const numbers = new Set();
    const log = [];
    if (!Array.isArray(values)) return log;

    for (const entry of values) {
      if (!entry || typeof entry !== 'object') continue;
      const number = Number(entry.number);
      if (!Number.isInteger(number) || !drawnSet.has(number) || numbers.has(number)) continue;
      if (!Array.isArray(entry.awards)) continue;
      const seenAwards = new Set();
      const awards = [];
      for (const award of entry.awards) {
        if (!award || typeof award !== 'object') continue;
        const card = Number(award.card);
        if (!Number.isInteger(card) || card < 1 || card > count || !tiers.has(award.tier)) continue;
        const key = `${card}:${award.tier}`;
        if (seenAwards.has(key)) continue;
        seenAwards.add(key);
        awards.push({ card, tier: award.tier });
      }
      if (!awards.length) continue;
      numbers.add(number);
      log.push({ number, awards });
    }

    log.sort((a, b) => drawn.indexOf(a.number) - drawn.indexOf(b.number));
    return log;
  }

  root.BingoGameState = {
    createGame,
    loadGame,
    draw,
    reset,
    toggleCard,
    applyRange,
  };
})(globalThis);
