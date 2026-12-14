import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/core.js';
import '../assets/qr.js';
import '../assets/pdf.js';

const Cards = globalThis.BingoCards;
const Pdf = globalThis.BingoPdf;
const Qr = globalThis.BingoQr;

// Verified module-for-module against node-qrcode 1.5.4 (byte mode, version 4-L).
const SAMPLE = [
  '111111101000011010110000001111111',
  '100000101001111100101001101000001',
  '101110101100101001111100101011101',
  '101110101110100001011110101011101',
  '101110100110100001011110101011101',
  '100000101110000011010110001000001',
  '111111101010101010101010101111111',
  '000000000011010110000011000000000',
  '110011100010110000011010100101111',
  '010111001000011010110000011111010',
  '111110100110000011010110000100110',
  '000100010100101001111100110001011',
  '100001100001011110100001011000001',
  '111011010110100001011110101000110',
  '110000110111111100101001111001010',
  '010001000111010110000011001110001',
  '011011110000110000011010100111000',
  '011101001010011010110000011001110',
  '111111100110000011010110000101010',
  '011101000100101001111100110110010',
  '011010101101011110100001011110010',
  '101011011100100001011110101001110',
  '001100111011111100101001111010010',
  '000101010011010110000011001110001',
  '110011101000110000011010111111011',
  '000000001100011010110000100010111',
  '111111100010000011010111101010110',
  '100000101100101001111100100010001',
  '101110101101011110100001111111000',
  '101110100100100001011110000111111',
  '101110100101111100101000100111000',
  '100000101111010110000010000111000',
  '111111101100110000011010101000001',
];

function rows(modules) {
  return modules.map(row => row.map(dark => (dark ? '1' : '0')).join(''));
}

test('encodes a byte payload into the externally verified matrix', () => {
  const qr = Qr.encode('Bingo test 123');
  assert.equal(qr.version, 4);
  assert.equal(qr.size, 33);
  assert.equal(qr.ecLevel, 'L');
  assert.equal(qr.mask, 4);
  assert.deepEqual(rows(qr.modules), SAMPLE);
});

test('is deterministic and honors a fixed mask', () => {
  const auto = Qr.encode('Bingo test 123');
  const fixed = Qr.encode('Bingo test 123', { mask: auto.mask });
  assert.deepEqual(fixed.modules, auto.modules);
  const masked = Qr.encode('Bingo test 123', { mask: 0 });
  assert.equal(masked.mask, 0);
  assert.notDeepEqual(masked.modules, auto.modules);
});

test('encodes by byte length, not character count', () => {
  assert.equal(Qr.MAX_BYTES, 78);
  assert.equal(Qr.encode('x'.repeat(Qr.MAX_BYTES)).size, 33);
  assert.equal(Qr.encode('è'.repeat(39)).size, 33);
  assert.throws(() => Qr.encode('x'.repeat(Qr.MAX_BYTES + 1)), /at most 78 bytes/);
  assert.throws(() => Qr.encode('è'.repeat(40)), /at most 78 bytes/);
  assert.throws(() => Qr.encode(''), /empty/);
});

test('fits the longest receipt link in one version 4-L symbol', () => {
  const seed = '00000009';
  const deck = Cards.generate(Cards.MAX_CARDS, Cards.seededRandom(seed));
  const longest = Pdf.receiptLink(Cards.deckCode(seed, deck), Cards.MAX_CARDS);
  assert.ok(Buffer.byteLength(longest) <= Qr.MAX_BYTES);
  const qr = Qr.encode(longest);
  assert.equal(qr.size, 33);
  assert.equal(rows(qr.modules).every(row => row.length === 33), true);
});

test('rejects masks outside 0 to 7', () => {
  for (const mask of [-1, 8, 1.5, '2', NaN]) {
    assert.throws(() => Qr.encode('Bingo', { mask }), /mask/);
  }
});
