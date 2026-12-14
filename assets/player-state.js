(function (root) {
  'use strict';

  // Player marks are local and expire, so a shared device does not keep another player's card.
  const STORAGE_KEY = 'bingo.player.v1';
  const TTL_MS = 3 * 24 * 60 * 60 * 1000;
  const RETENTION_DAYS = TTL_MS / (24 * 60 * 60 * 1000);
  const MAX_ENTRIES = 20;
  const CLOCK_SKEW_MS = 60000;
  // Prizes owns the row tiers; the player view adds bingo.
  const TIERS = [...root.BingoPrizes.TIERS, 'bingo'];
  const TIER_MIN = { ambo: 2, terna: 3, quaterna: 4, cinquina: 5 };

  function entryKey(code, card) {
    return `${code}|${card}`;
  }

  function cardNumbers(grid) {
    const numbers = [];
    for (const row of grid) {
      for (const value of row) {
        if (value !== null) numbers.push(value);
      }
    }
    return numbers;
  }

  function sanitizeMarks(values, grid) {
    const valid = new Set(cardNumbers(grid));
    const marks = new Set();
    for (const value of Array.isArray(values) ? values : []) {
      const number = Number(value);
      if (valid.has(number)) marks.add(number);
    }
    return [...marks].sort((a, b) => a - b);
  }

  function prune(store, now = Date.now()) {
    const kept = [];
    const source = store && typeof store === 'object' ? store : {};

    for (const [key, entry] of Object.entries(source)) {
      if (!entry || typeof entry !== 'object') continue;
      const savedAt = Number(entry.savedAt);
      if (!Number.isFinite(savedAt) || savedAt > now + CLOCK_SKEW_MS || now - savedAt > TTL_MS) continue;
      if (!Array.isArray(entry.marks)) continue;
      const marks = [...new Set(entry.marks.map(Number).filter(number =>
        Number.isInteger(number) && number >= 1 && number <= 90
      ))].slice(0, 15);
      if (!marks.length) continue;
      kept.push([key, { marks, savedAt }]);
    }

    kept.sort((a, b) => b[1].savedAt - a[1].savedAt);
    return Object.fromEntries(kept.slice(0, MAX_ENTRIES));
  }

  function load(store, code, card, grid, now = Date.now()) {
    const entry = prune(store, now)[entryKey(code, card)];
    return entry ? sanitizeMarks(entry.marks, grid) : [];
  }

  function save(store, code, card, grid, marks, now = Date.now()) {
    const next = prune(store, now);
    const key = entryKey(code, card);
    const clean = sanitizeMarks(marks, grid);
    if (!clean.length) {
      delete next[key];
      return next;
    }
    next[key] = { marks: clean, savedAt: now };
    return prune(next, now);
  }

  function toggle(marks, number) {
    const next = new Set(Array.isArray(marks) ? marks : []);
    if (next.has(number)) next.delete(number);
    else next.add(number);
    return [...next].sort((a, b) => a - b);
  }

  function progress(grid, marks) {
    const marked = new Set(marks);
    const numbers = cardNumbers(grid);
    const rowCounts = grid.map(row => row.reduce(
      (count, value) => count + (value !== null && marked.has(value) ? 1 : 0),
      0
    ));
    const total = numbers.reduce((count, number) => count + (marked.has(number) ? 1 : 0), 0);
    return {
      rows: rowCounts,
      cinquine: rowCounts.flatMap((count, index) => count === 5 ? [index + 1] : []),
      total,
      possible: numbers.length,
      bingo: total === numbers.length,
    };
  }

  function tiers(grid, marks) {
    const state = progress(grid, marks);
    const result = {
      bingo: state.bingo,
      highest: '',
      rows: state.rows,
      total: state.total,
      possible: state.possible,
    };

    for (const tier of TIERS) {
      if (tier !== 'bingo') {
        result[tier] = state.rows.flatMap(
          (count, index) => count >= TIER_MIN[tier] ? [index + 1] : []
        );
      }
      if (tier === 'bingo' ? state.bingo : result[tier].length) result.highest = tier;
    }

    return result;
  }

  const api = {
    STORAGE_KEY,
    RETENTION_DAYS,
    MAX_ENTRIES,
    prune,
    load,
    save,
    toggle,
    progress,
    tiers,
  };

  root.BingoPlayer = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
