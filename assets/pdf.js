(function (root) {
  'use strict';

  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN = 36;
  const GAP = 14;
  const CARD_W = 523.28;
  const CARD_H = 228;
  const HEADER_H = 34;
  const TABLE_H = 176;
  const CARDS_PER_PAGE = 3;
  const COL_W = CARD_W / 9;
  const ROW_H = TABLE_H / 3;
  const TOP_MARGIN = (PAGE_H - (CARDS_PER_PAGE * CARD_H + (CARDS_PER_PAGE - 1) * GAP)) / 2;
  const SITE = 'bingo.poppi.cc';
  const MAX_LABEL = 24;

  const THEMES = {
    classico: {
      labelKey: 'themeClassico',
      header: [13, 118, 110],
      headerInk: [245, 251, 248],
      numberInk: [26, 33, 34],
      grid: [199, 210, 207],
      cell: [255, 255, 255],
      accent: [13, 118, 110],
    },
    natale: {
      labelKey: 'themeNatale',
      header: [12, 23, 17],
      headerInk: [232, 195, 117],
      numberInk: [31, 49, 40],
      grid: [207, 199, 180],
      cell: [255, 255, 255],
      accent: [168, 130, 60],
    },
    crema: {
      labelKey: 'themeCrema',
      header: [241, 232, 216],
      headerInk: [143, 29, 23],
      numberInk: [31, 49, 40],
      grid: [216, 203, 184],
      cell: [255, 250, 240],
      accent: [179, 38, 30],
    },
    biancoNero: {
      labelKey: 'themeBiancoNero',
      header: [26, 26, 26],
      headerInk: [255, 255, 255],
      numberInk: [0, 0, 0],
      grid: [179, 179, 179],
      cell: [255, 255, 255],
      accent: [26, 26, 26],
    },
  };

  const THEME_IDS = Object.keys(THEMES);
  // Keep labels ASCII: stream lengths and xref offsets use JS string length, while the download is UTF-8.
  const LABELS = {
    it: { card: 'Cartella', title: 'cartelle' },
    en: { card: 'Card', title: 'cards' },
    fr: { card: 'Carte', title: 'cartes' },
  };
  const DIGIT_WIDTH = 556;
  // Helvetica-Bold advance widths (1/1000 em) for ASCII 32-126, used to size the label chip.
  const BOLD_WIDTHS = [
    278, 333, 474, 556, 556, 889, 722, 278, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
    975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
    278, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
    611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
  ];
  // v1 is frozen: the PDF carries the seed plus display settings, so this sequence and the checksum must rebuild the same deck forever.
  const DECK_VERSION = 1;
  const SEED_MARKER = `BINGO-SEED-${DECK_VERSION}:`;
  // The real payload is a few hundred bytes; cap it before parsing untrusted PDF text.
  const MAX_SEED_PAYLOAD = 2048;
  const LANGUAGES = Object.keys(LABELS);

  function resolveLang(value) {
    return LANGUAGES.includes(value) ? value : 'it';
  }

  // PDF text is written as single-byte WinAnsi, so keep the user label printable ASCII.
  function cleanLabel(value) {
    return String(value == null ? '' : value)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_LABEL);
  }

  function buildPdf({ cards, seed, theme, lang, label }) {
    const Cards = root.BingoCards;
    if (!Cards) throw new Error('Card module is unavailable.');
    if (!Array.isArray(cards) || cards.length < Cards.MIN_CARDS || cards.length > Cards.MAX_CARDS) {
      throw new Error(`A deck must contain ${Cards.MIN_CARDS} to ${Cards.MAX_CARDS} cards.`);
    }
    if (!Cards.validateDeck(cards)) throw new Error('Invalid deck.');
    if (!Cards.isSeed(seed)) throw new Error('Invalid seed.');

    const checksum = Cards.deckChecksum(cards);
    if (Cards.deckChecksum(Cards.generate(cards.length, Cards.seededRandom(seed))) !== checksum) {
      throw new Error('Seed does not match cards.');
    }

    const code = resolveLang(lang);
    const labels = LABELS[code];
    const themeId = THEME_IDS.includes(theme) ? theme : 'classico';
    const palette = THEMES[themeId];
    const pageCount = Math.ceil(cards.length / CARDS_PER_PAGE);
    const deckCode = Cards.deckCode(seed, cards);
    const printLabel = cleanLabel(label);

    const objects = [];
    const add = body => {
      objects.push(body);
      return objects.length;
    };

    add('<< /Type /Catalog /Pages 2 0 R >>');
    add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    add(`<< /Title (${pdfString(pdfTitle(cards.length, code))}) /Author (Bingo) /Producer (Bingo) /Subject (Bingo deck ${pdfString(deckCode)}) >>`);

    const payload = SEED_MARKER + JSON.stringify({
      v: DECK_VERSION,
      seed,
      count: cards.length,
      theme: themeId,
      lang: code,
      checksum,
      label: printLabel || undefined,
    });
    const seedNumber = add(`<< /Length ${payload.length} >>\nstream\n${payload}\nendstream`);
    objects[0] = `<< /Type /Catalog /Pages 2 0 R /BingoSeed ${seedNumber} 0 R >>`;

    const kids = [];
    for (let page = 0; page < pageCount; page += 1) {
      const pageCards = cards.slice(page * CARDS_PER_PAGE, (page + 1) * CARDS_PER_PAGE);
      const content = pageContent(pageCards, page * CARDS_PER_PAGE, labels, palette, deckCode, printLabel);
      const contentNumber = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
      const pageNumber = add(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNumber} 0 R >>`
      );
      kids.push(pageNumber);
    }

    objects[1] = `<< /Type /Pages /Kids [${kids.map(number => `${number} 0 R`).join(' ')}] /Count ${kids.length} >>`;

    const parts = ['%PDF-1.4\n'];
    const offsets = [0];
    let length = parts[0].length;
    objects.forEach((body, index) => {
      offsets.push(length);
      const chunk = `${index + 1} 0 obj\n${body}\nendobj\n`;
      parts.push(chunk);
      length += chunk.length;
    });

    const xrefOffset = length;
    parts.push(`xref\n0 ${objects.length + 1}\n`);
    parts.push('0000000000 65535 f \n');
    for (let i = 1; i <= objects.length; i += 1) {
      parts.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    parts.push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

    return parts.join('');
  }

  function pageContent(cards, startIndex, labels, palette, deckCode, label) {
    const lines = ['q'];
    const right = MARGIN + CARD_W - 14;
    const tint = mix(palette.cell, palette.accent, 0.045);
    const muted = mix(palette.numberInk, palette.cell, 0.42);

    cards.forEach((card, index) => {
      const cardNumber = startIndex + index + 1;
      const top = PAGE_H - TOP_MARGIN - index * (CARD_H + GAP);
      const tableTop = top - HEADER_H;
      const bottom = top - CARD_H;

      lines.push(color(palette.cell, false));
      lines.push(`${n(MARGIN)} ${n(tableTop - TABLE_H)} ${n(CARD_W)} ${n(TABLE_H)} re f`);

      lines.push(color(tint, false));
      lines.push(`${n(MARGIN)} ${n(tableTop - 2 * ROW_H)} ${n(CARD_W)} ${n(ROW_H)} re f`);

      lines.push(color(palette.header, false));
      lines.push(`${n(MARGIN)} ${n(top - HEADER_H)} ${n(CARD_W)} ${n(HEADER_H)} re f`);

      lines.push(color(palette.accent, false));
      lines.push(`${n(MARGIN)} ${n(tableTop - 1.5)} ${n(CARD_W)} 1.5 re f`);

      lines.push('0.75 w');
      lines.push(color(palette.grid, true));
      lines.push(`${n(MARGIN)} ${n(bottom)} ${n(CARD_W)} ${n(CARD_H)} re S`);

      lines.push('0.4 w');
      for (let column = 1; column < 9; column += 1) {
        const x = MARGIN + column * COL_W;
        lines.push(`${n(x)} ${n(tableTop - TABLE_H)} m ${n(x)} ${n(tableTop)} l S`);
      }
      for (let row = 1; row < 3; row += 1) {
        const y = tableTop - row * ROW_H;
        lines.push(`${n(MARGIN)} ${n(y)} m ${n(MARGIN + CARD_W)} ${n(y)} l S`);
      }

      const titleX = MARGIN + 32;
      lines.push(brandMark(MARGIN + 12, top - 23.5, 13, palette.headerInk));
      lines.push(text('/F2 14 Tf', palette.headerInk, titleX, top - 22.3, `${labels.card} ${cardNumber}`));

      if (label) {
        const chipW = textWidth(label, 8) + 12;
        const chipX = right - chipW;
        const chipY = top - 24.5;
        lines.push('0.6 w');
        lines.push(color(palette.headerInk, true));
        lines.push(`${n(chipX)} ${n(chipY)} ${n(chipW)} 15 re S`);
        lines.push(text('/F2 8 Tf', palette.headerInk, chipX + 6, top - 20.2, label));
      }

      card.forEach((row, rowIndex) => {
        row.forEach((value, columnIndex) => {
          if (value === null) return;
          const digits = String(value).length;
          const width = (DIGIT_WIDTH / 1000) * 21 * digits;
          const x = MARGIN + columnIndex * COL_W + COL_W / 2 - width / 2;
          const y = tableTop - rowIndex * ROW_H - ROW_H / 2 - 7.3;
          lines.push(text('/F2 21 Tf', palette.numberInk, x, y, String(value)));
        });
      });

      lines.push(text('/F1 6.5 Tf', muted, MARGIN + 14, bottom + 8.2, `Bingo / 1-90 - ${deckCode}`));

      const siteWidth = textWidth(SITE, 7);
      const siteX = right - siteWidth;
      lines.push(brandMark(siteX - 11, bottom + 5.5, 7, palette.accent));
      lines.push(text('/F1 7 Tf', muted, siteX, bottom + 8.2, SITE));
    });

    lines.push('Q');
    return lines.join('\n');
  }

  function brandMark(x, y, size, rgb) {
    // The mark's visible bounds are 196 of the SVG's 256 units.
    const u = size / 196;
    const cell = 80 * u;
    const gap = 20 * u;
    const radius = 21 * u;
    const left = x;
    const right = x + cell + gap;
    const top = y + size - cell;
    const bottom = y + 16 * u;
    return [
      color(rgb, false),
      roundedRect(left, top, cell, cell, radius),
      roundedRect(right, top, cell, cell, radius),
      roundedRect(left, bottom, cell, cell, radius),
      circle(x + 148 * u, y + 48 * u, 48 * u),
      'f',
    ].join('\n');
  }

  function roundedRect(x, y, w, h, r) {
    const k = 0.5523 * r;
    return [
      `${n(x + r)} ${n(y)} m`,
      `${n(x + w - r)} ${n(y)} l`,
      `${n(x + w - r + k)} ${n(y)} ${n(x + w)} ${n(y + r - k)} ${n(x + w)} ${n(y + r)} c`,
      `${n(x + w)} ${n(y + h - r)} l`,
      `${n(x + w)} ${n(y + h - r + k)} ${n(x + w - r + k)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)} c`,
      `${n(x + r)} ${n(y + h)} l`,
      `${n(x + r - k)} ${n(y + h)} ${n(x)} ${n(y + h - r + k)} ${n(x)} ${n(y + h - r)} c`,
      `${n(x)} ${n(y + r)} l`,
      `${n(x)} ${n(y + r - k)} ${n(x + r - k)} ${n(y)} ${n(x + r)} ${n(y)} c`,
      'h',
    ].join('\n');
  }

  function circle(cx, cy, r) {
    const k = 0.5523 * r;
    return [
      `${n(cx + r)} ${n(cy)} m`,
      `${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)} c`,
      `${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)} c`,
      `${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)} c`,
      `${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)} c`,
      'h',
    ].join('\n');
  }

  function mix(a, b, t) {
    return a.map((value, index) => Math.round(value + (b[index] - value) * t));
  }

  function text(font, rgb, x, y, value) {
    return `BT\n${font}\n${color(rgb, false)}\n1 0 0 1 ${n(x)} ${n(y)} Tm\n(${pdfString(value)}) Tj\nET`;
  }

  function color(rgb, stroke) {
    const [r, g, b] = rgb;
    if (r === g && g === b) return `${n(r / 255)} ${stroke ? 'G' : 'g'}`;
    return `${n(r / 255)} ${n(g / 255)} ${n(b / 255)} ${stroke ? 'RG' : 'rg'}`;
  }

  function n(value) {
    return String(Math.round(value * 1000) / 1000);
  }

  function textWidth(value, size) {
    let total = 0;
    for (let index = 0; index < value.length; index += 1) {
      const code = value.charCodeAt(index);
      total += code >= 32 && code <= 126 ? BOLD_WIDTHS[code - 32] : 556;
    }
    return (total * size) / 1000;
  }

  function pdfString(value) {
    return String(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  function pdfTitle(count, lang) {
    return `Bingo - ${count} ${LABELS[resolveLang(lang)].title}`;
  }

  function pdfFilename(count, label = '') {
    const slug = cleanLabel(label)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32);
    return `bingo-cartelle-${count}${slug ? `-${slug}` : ''}.pdf`;
  }

  function parseDeck(source) {
    const Cards = root.BingoCards;
    if (!Cards) throw new Error('Card module is unavailable.');
    const text = typeof source === 'string' ? source : new TextDecoder().decode(source);
    const start = text.indexOf(SEED_MARKER);
    if (start < 0) throw new Error('No Bingo deck found.');
    const end = text.indexOf('\nendstream', start);
    if (end < 0) throw new Error('Incomplete deck data.');

    const payloadStart = start + SEED_MARKER.length;
    if (end - payloadStart > MAX_SEED_PAYLOAD) throw new Error('Invalid deck data.');

    let data;
    try {
      data = JSON.parse(text.slice(payloadStart, end).trim());
    } catch (error) {
      throw new Error('Invalid deck data.');
    }
    if (!data || data.v !== DECK_VERSION || !Cards.isSeed(data.seed)) {
      throw new Error('Invalid deck data.');
    }
    if (!Number.isInteger(data.count) || data.count < Cards.MIN_CARDS || data.count > Cards.MAX_CARDS) {
      throw new Error('Invalid deck size.');
    }
    if (typeof data.checksum !== 'string' || !/^[0-9a-f]{8}$/.test(data.checksum)) {
      throw new Error('Invalid deck checksum.');
    }

    const cards = Cards.generate(data.count, Cards.seededRandom(data.seed));
    if (Cards.deckChecksum(cards) !== data.checksum) throw new Error('Invalid deck checksum.');

    return {
      cards,
      theme: THEME_IDS.includes(data.theme) ? data.theme : 'classico',
      seed: data.seed,
      lang: resolveLang(data.lang),
      label: cleanLabel(data.label),
    };
  }

  const api = {
    MAX_LABEL,
    THEMES,
    THEME_IDS,
    cleanLabel,
    buildPdf,
    parseDeck,
    pdfTitle,
    pdfFilename,
  };

  root.BingoPdf = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
