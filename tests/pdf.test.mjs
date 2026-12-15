import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/core.js';
import '../assets/qr.js';
import '../assets/pdf.js';

const Cards = globalThis.BingoCards;
const Pdf = globalThis.BingoPdf;
const Qr = globalThis.BingoQr;

const SEED = '00000009';
const cards = Cards.generate(5, Cards.seededRandom(SEED));

test('builds a valid one-page PDF for five cards', () => {
  const pdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.ok(pdf.endsWith('%%EOF\n'));
  assert.equal(/[^\x00-\x7F]/.test(pdf), false);
  assert.match(pdf, /\/Count 1\b/);
  assert.equal((pdf.match(/\/MediaBox \[0 0 841\.89 595\.28\]/g) || []).length, 1);
  assert.equal((pdf.match(/\(C\.\) Tj/g) || []).length, 5);
  for (let n = 1; n <= 5; n += 1) {
    assert.ok(pdf.includes(`(${String(n).padStart(2, '0')}) Tj`), `number ${n}`);
  }
  assert.ok(pdf.includes('(Bingo - 5 cartelle)'));
  const code = Cards.deckCode(SEED, cards);
  assert.equal((pdf.match(new RegExp(`\\(${code}\\) Tj`, 'g')) || []).length, 5);
});

test('builds the vertical layout on a portrait page', () => {
  const pdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it', orientation: 'vertical' });
  assert.match(pdf, /\/Count 1\b/);
  assert.equal((pdf.match(/\/MediaBox \[0 0 595\.28 841\.89\]/g) || []).length, 1);
  assert.equal((pdf.match(/\(C\.\) Tj/g) || []).length, 5);
  const code = Cards.deckCode(SEED, cards);
  assert.equal((pdf.match(new RegExp(`\\(${code}\\) Tj`, 'g')) || []).length, 5);
  assert.equal(
    Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it', orientation: 'nope' }),
    Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' })
  );
});

test('writes correct xref offsets', () => {
  const pdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  const start = pdf.indexOf('xref\n0 ');
  const end = pdf.indexOf('trailer', start);
  const entries = pdf.slice(start, end).trimEnd().split('\n').slice(2);
  assert.equal(entries[0], '0000000000 65535 f ');
  const objects = [...pdf.matchAll(/(\d+) 0 obj/g)];
  assert.equal(entries.length - 1, objects.length);
  objects.forEach((match, index) => {
    const offset = Number(entries[index + 1].slice(0, 10));
    assert.equal(pdf.slice(offset, offset + match[0].length), match[0]);
  });
  const xref = Number(pdf.match(/startxref\n(\d+)\n%%EOF/)[1]);
  assert.equal(pdf.slice(xref, xref + 4), 'xref');
});

test('uses the theme palette', () => {
  const classic = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  assert.ok(classic.includes('0.051 0.463 0.431 rg'));
  const cream = Pdf.buildPdf({ cards, seed: SEED, theme: 'crema', lang: 'it' });
  assert.ok(cream.includes('1 0.98 0.941 rg'));
  const christmas = Pdf.buildPdf({ cards, seed: SEED, theme: 'natale', lang: 'it' });
  assert.ok(christmas.includes('0.659 0.51 0.235 rg'));
});

test('black and white uses grayscale operators only', () => {
  const pdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'biancoNero', lang: 'it' });
  assert.equal(/\b\d+(?:\.\d+)?(?:\s+\d+(?:\.\d+)?){2}\s+(?:rg|RG)\b/.test(pdf), false);
  assert.equal(/(?:^|\s)0 (?:g|G)(?:\s|$)/m.test(pdf), false);
  const receipts = Pdf.buildReceipts({ cards, seed: SEED, theme: 'biancoNero', lang: 'it' });
  assert.equal(/\b\d+(?:\.\d+)?(?:\s+\d+(?:\.\d+)?){2}\s+(?:rg|RG)\b/.test(receipts), false);
  assert.equal(/(?:^|\s)0 (?:g|G)(?:\s|$)/m.test(receipts), false);
});

test('localizes metadata', () => {
  const english = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'en' });
  assert.ok(english.includes('(Bingo - 5 cards)'));
  const french = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'fr' });
  assert.ok(french.includes('(Bingo - 5 cartes)'));
  assert.equal(Pdf.pdfTitle(3, '__proto__'), 'Bingo - 3 cartelle');
  const fallback = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: '__proto__' });
  assert.equal(fallback, Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' }));
});

test('prints a per-session label on every card and round-trips it', () => {
  const pdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it', label: '  Città  sera 01 ' });
  assert.equal(/[^\x00-\x7F]/.test(pdf), false);
  assert.equal((pdf.match(/\(Citta sera 01\) Tj/g) || []).length, 5);
  assert.ok(pdf.includes('"label":"Citta sera 01"'));
  assert.equal(Pdf.parseDeck(pdf).label, 'Citta sera 01');

  const edge = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it', label: 'endstream' });
  assert.equal(Pdf.parseDeck(edge).label, 'endstream');
});

test('cleans and bounds the label', () => {
  assert.equal(Pdf.cleanLabel(null), '');
  assert.equal(Pdf.cleanLabel('Caffè'), 'Caffe');
  assert.equal(Pdf.cleanLabel('  due   spazi  '), 'due spazi');
  assert.equal(Pdf.cleanLabel('a'.repeat(40)).length, 24);
});

test('is deterministic', () => {
  const first = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  const second = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  assert.equal(first, second);
});

test('unknown theme falls back to Classico', () => {
  const classic = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  const unknown = Pdf.buildPdf({ cards, seed: SEED, theme: 'unknown', lang: 'it' });
  assert.equal(unknown, classic);
});

test('rejects invalid cards, seeds, and duplicate decks', () => {
  const invalid = cards.map(card => card.map(row => row.slice()));
  const row = invalid[0];
  row[row.findIndex(value => value !== null)] = null;
  assert.throws(() => Pdf.buildPdf({ cards: [invalid[0]], seed: SEED, theme: 'classico', lang: 'it' }), /Invalid deck/);
  assert.throws(() => Pdf.buildPdf({ cards: [cards[0], cards[0]], seed: SEED, theme: 'classico', lang: 'it' }), /Invalid deck/);
  assert.throws(() => Pdf.buildPdf({ cards: [], seed: SEED, theme: 'classico', lang: 'it' }), /1 to 5000/);
  assert.throws(() => Pdf.buildPdf({ cards: new Array(5001), seed: SEED, theme: 'classico', lang: 'it' }), /1 to 5000/);
  assert.throws(() => Pdf.buildPdf({ cards, seed: 'nope', theme: 'classico', lang: 'it' }), /Invalid seed/);
  assert.throws(() => Pdf.buildPdf({ cards, seed: '0000000a', theme: 'classico', lang: 'it' }), /Seed does not match cards/);
});

test('paginates six cards per sheet', () => {
  const six = Cards.generate(6, Cards.seededRandom(SEED));
  assert.match(Pdf.buildPdf({ cards: six, seed: SEED, theme: 'classico', lang: 'it' }), /\/Count 1\b/);
  const seven = Cards.generate(7, Cards.seededRandom(SEED));
  assert.match(Pdf.buildPdf({ cards: seven, seed: SEED, theme: 'classico', lang: 'it' }), /\/Count 2\b/);
});

test('builds decks above the old 100-card cap', () => {
  const deck = Cards.generate(101, Cards.seededRandom(SEED));
  const pdf = Pdf.buildPdf({ cards: deck, seed: SEED, theme: 'classico', lang: 'it' });
  assert.match(pdf, /\/Count 17\b/);
});

test('builds and parses the maximum deck', () => {
  const deck = Cards.generate(Cards.MAX_CARDS, Cards.seededRandom(SEED));
  const pdf = Pdf.buildPdf({ cards: deck, seed: SEED, theme: 'classico', lang: 'it' });
  assert.match(pdf, /\/Count 834\b/);
  assert.equal(Pdf.parseDeck(pdf).cards.length, Cards.MAX_CARDS);
});

test('names the file from the card count', () => {
  assert.equal(Pdf.pdfFilename(24), 'bingo-cartelle-24.pdf');
  assert.equal(Pdf.pdfFilename(24, 'SERA 01'), 'bingo-cartelle-24-sera-01.pdf');
  assert.equal(Pdf.pdfTitle(3, 'en'), 'Bingo - 3 cards');
});

test('embeds a seed that round-trips through parseDeck', () => {
  const pdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'natale', lang: 'en', orientation: 'vertical' });
  const deck = Pdf.parseDeck(pdf);
  assert.deepEqual(deck.cards, cards);
  assert.equal(deck.theme, 'natale');
  assert.equal(deck.seed, SEED);
  assert.equal(deck.lang, 'en');
  assert.equal(deck.orientation, 'vertical');
  assert.equal(Pdf.parseDeck(pdf.replace('"lang":"en"', '"lang":"__proto__"')).lang, 'it');
  assert.equal(Pdf.parseDeck(pdf.replace('"theme":"natale"', '"theme":"__proto__"')).theme, 'classico');
  assert.equal(
    Pdf.parseDeck(pdf.replace('"orientation":"vertical"', '"orientation":"__proto__"')).orientation,
    'horizontal'
  );
  assert.equal(Pdf.parseDeck(pdf.replace('"orientation":"vertical",', '')).orientation, 'horizontal');
});

test('builds a receipt sheet with one QR per card', () => {
  const pdf = Pdf.buildReceipts({ cards, seed: SEED, theme: 'classico', lang: 'it', label: 'SERA 01' });
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.ok(pdf.endsWith('%%EOF\n'));
  assert.equal(/[^\x00-\x7F]/.test(pdf), false);
  assert.match(pdf, /\/Count 1\b/);
  assert.equal((pdf.match(/\/Subtype \/Image /g) || []).length, 5);
  assert.equal((pdf.match(/\/ImageMask true/g) || []).length, 5);
  assert.ok(pdf.includes('/Title (Bingo - 5 ricevute)'));
  assert.ok(pdf.includes('(RICEVUTA 001) Tj'));
  assert.ok(pdf.includes('(RICEVUTA 005) Tj'));
  const deck = Pdf.parseDeck(pdf);
  assert.deepEqual(deck.cards, cards);
  assert.equal(deck.label, 'SERA 01');
});

test('keeps cards and receipts as separate downloads', () => {
  const cardsPdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it', receipts: true });
  assert.equal(cardsPdf.includes('ImageMask'), false);
  assert.match(cardsPdf, /\/Count 1\b/);
  assert.ok(cardsPdf.includes('/Title (Bingo - 5 cartelle)'));

  const receiptsPdf = Pdf.buildReceipts({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  assert.match(receiptsPdf, /\/Count 1\b/);
  assert.equal((receiptsPdf.match(/\/ImageMask true/g) || []).length, 5);
  assert.ok(receiptsPdf.includes('/Title (Bingo - 5 ricevute)'));
  assert.equal(Pdf.parseDeck(receiptsPdf).cards.length, 5);
});

test('paginates receipts twelve per sheet', () => {
  const deck = Cards.generate(13, Cards.seededRandom(SEED));
  const pdf = Pdf.buildReceipts({ cards: deck, seed: SEED, theme: 'classico', lang: 'it' });
  assert.match(pdf, /\/Count 2\b/);
  assert.equal((pdf.match(/\/ImageMask true/g) || []).length, 13);
  const pages = [...pdf.matchAll(/\/XObject << (.*?) >>/g)];
  assert.equal(pages.length, 2);
  assert.equal((pages[0][1].match(/\/Im\d+/g) || []).length, 12);
  assert.equal((pages[1][1].match(/\/Im\d+/g) || []).length, 1);
});

test('cuts only the rows the sheet uses', () => {
  const pdf = Pdf.buildReceipts({ cards, seed: SEED, theme: 'biancoNero', lang: 'it' });
  assert.ok(pdf.includes('32 420.945 m 32 809.89 l S'));
  assert.equal(pdf.includes('32 32 m 32 809.89 l S'), false);
});

test('packs the QR as a 1-bit image mask', () => {
  const pdf = Pdf.buildReceipts({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  const match = pdf.match(
    /\/ImageMask true \/Decode \[1 0\] \/BitsPerComponent 1 \/Filter \/ASCIIHexDecode \/Length \d+ >>\nstream\n([0-9a-f]+)>\nendstream/
  );
  assert.ok(match, 'first QR image');
  const link = Pdf.receiptLink(Cards.deckCode(SEED, cards), 1);
  const qr = Qr.encode(link);
  const bytesPerRow = Math.ceil(qr.size / 8);
  const hex = match[1];
  for (let row = 0; row < qr.size; row += 1) {
    for (let column = 0; column < qr.size; column += 1) {
      const offset = (row * bytesPerRow + (column >> 3)) * 2;
      const byte = Number.parseInt(hex.slice(offset, offset + 2), 16);
      const dark = Boolean(byte & (0x80 >> (column & 7)));
      assert.equal(dark, qr.modules[row][column], `module ${row},${column}`);
    }
  }
});

test('names and localizes receipt files', () => {
  assert.equal(Pdf.receiptFilename(5, 'SERA 01'), 'bingo-ricevute-5-sera-01.pdf');
  assert.equal(Pdf.receiptFilename(5), 'bingo-ricevute-5.pdf');
  assert.equal(Pdf.receiptTitle(3, 'fr'), 'Bingo - 3 recus');
  assert.equal(Pdf.receiptTitle(3, 'en'), 'Bingo - 3 receipts');
  assert.equal(Pdf.receiptTitle(3, '__proto__'), 'Bingo - 3 ricevute');
  const french = Pdf.buildReceipts({ cards, seed: SEED, theme: 'natale', lang: 'fr' });
  assert.ok(french.includes('(RECU 001) Tj'));
  assert.ok(french.includes('(Signature) Tj'));
});

test('parseDeck rejects missing, malformed, and tampered seeds', () => {
  assert.throws(() => Pdf.parseDeck('%PDF-1.4\nno deck here'), /No Bingo deck/);
  assert.throws(() => Pdf.parseDeck('BINGO-SEED-1:{oops\nendstream'), /Invalid deck/);
  assert.throws(() => Pdf.parseDeck(`BINGO-SEED-1:${'x'.repeat(4096)}\nendstream`), /Invalid deck/);

  const pdf = Pdf.buildPdf({ cards, seed: SEED, theme: 'classico', lang: 'it' });
  assert.throws(() => Pdf.parseDeck(pdf.replace('"v":1', '"v":2')), /Invalid deck/);

  const numericChecksum = JSON.stringify({
    v: 1,
    seed: SEED,
    count: cards.length,
    theme: 'classico',
    lang: 'it',
    checksum: 1,
  });
  assert.throws(() => Pdf.parseDeck(`BINGO-SEED-1:${numericChecksum}\nendstream`), /checksum/);

  const wrongSeed = JSON.stringify({
    v: 1,
    seed: '0000000a',
    count: cards.length,
    theme: 'classico',
    lang: 'it',
    checksum: Cards.deckChecksum(cards),
  });
  assert.throws(() => Pdf.parseDeck(`BINGO-SEED-1:${wrongSeed}\nendstream`), /checksum/);

  const badSize = JSON.stringify({
    v: 1,
    seed: SEED,
    count: 0,
    theme: 'classico',
    lang: 'it',
    checksum: Cards.deckChecksum(cards),
  });
  assert.throws(() => Pdf.parseDeck(`BINGO-SEED-1:${badSize}\nendstream`), /Invalid deck size/);
});
