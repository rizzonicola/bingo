(function (root) {
  'use strict';

  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN = 24;
  const CARD_STRIP = 46;
  const CARD_PAD = 7;
  const NUMBER_SIZE = 21;
  const CUT_WIDTH = 0.9;
  const ORIENTATIONS = ['horizontal', 'vertical'];
  const DEFAULT_ORIENTATION = 'horizontal';
  const LAYOUTS = {
    horizontal: { pageW: PAGE_H, pageH: PAGE_W, columns: 2, rows: 3, vertical: false },
    vertical: { pageW: PAGE_W, pageH: PAGE_H, columns: 3, rows: 2, vertical: true },
  };
  const SITE = 'bingo.poppi.cc';
  const MAX_LABEL = 24;
  const RECEIPT_COLUMNS = 3;
  const RECEIPT_ROWS = 4;
  const RECEIPTS_PER_PAGE = RECEIPT_COLUMNS * RECEIPT_ROWS;
  const RECEIPT_MARGIN = 32;
  const RECEIPT_W = (PAGE_W - RECEIPT_MARGIN * 2) / RECEIPT_COLUMNS;
  const RECEIPT_H = (PAGE_H - RECEIPT_MARGIN * 2) / RECEIPT_ROWS;
  const RECEIPT_QR = 68;
  const RECEIPT_QR_PANEL = RECEIPT_QR + 18;

  const THEMES = {
    classico: {
      labelKey: 'themeClassico',
      numberInk: [26, 33, 34],
      grid: [199, 210, 207],
      cell: [255, 255, 255],
      accent: [13, 118, 110],
    },
    natale: {
      labelKey: 'themeNatale',
      numberInk: [31, 49, 40],
      grid: [207, 199, 180],
      cell: [255, 255, 255],
      accent: [168, 130, 60],
    },
    crema: {
      labelKey: 'themeCrema',
      numberInk: [31, 49, 40],
      grid: [216, 203, 184],
      cell: [255, 250, 240],
      accent: [179, 38, 30],
    },
    biancoNero: {
      labelKey: 'themeBiancoNero',
      numberInk: [26, 26, 26],
      grid: [179, 179, 179],
      cell: [255, 255, 255],
      accent: [26, 26, 26],
    },
  };

  const THEME_IDS = Object.keys(THEMES);
  // Keep labels ASCII: stream lengths and xref offsets use JS string length, while the download is UTF-8.
  const LABELS = {
    it: {
      title: 'cartelle',
      receipt: 'RICEVUTA',
      receipts: 'ricevute',
      cardCaption: 'CARTELLA',
      codeCaption: 'CODICE PARTITA',
      labelCaption: 'ETICHETTA',
      scan: 'Inquadra il QR',
      signature: 'Firma di ritiro',
      date: 'Data',
    },
    en: {
      title: 'cards',
      receipt: 'RECEIPT',
      receipts: 'receipts',
      cardCaption: 'CARD',
      codeCaption: 'GAME CODE',
      labelCaption: 'LABEL',
      scan: 'Scan the QR',
      signature: 'Signature',
      date: 'Date',
    },
    fr: {
      title: 'cartes',
      receipt: 'RECU',
      receipts: 'recus',
      cardCaption: 'CARTE',
      codeCaption: 'CODE PARTIE',
      labelCaption: 'ETIQUETTE',
      scan: 'Scannez le QR',
      signature: 'Signature',
      date: 'Date',
    },
  };
  const DIGIT_WIDTH = 556;
  // Helvetica-Bold advance widths (1/1000 em) for ASCII 32-126, used to fit the strip label.
  const BOLD_WIDTHS = [
    278, 333, 474, 556, 556, 889, 722, 278, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
    975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
    278, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
    611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
  ];
  // Helvetica advance widths (1/1000 em) for ASCII 32-126, used for the fine print in the info strip.
  const HELVETICA_WIDTHS = [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
    1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
    333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
    556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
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

  function resolveOrientation(value) {
    return ORIENTATIONS.includes(value) ? value : DEFAULT_ORIENTATION;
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

  function buildPdf(options) {
    return build(options, false);
  }

  function buildReceipts(options) {
    return build(options, true);
  }

  function build(options, receiptsOnly) {
    const { cards, seed, theme, lang, label, orientation } = options || {};
    const Cards = root.BingoCards;
    const Qr = root.BingoQr;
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
    const orientationId = resolveOrientation(orientation);
    const layout = LAYOUTS[orientationId];
    const cardsPerPage = layout.columns * layout.rows;
    const cardPageCount = Math.ceil(cards.length / cardsPerPage);
    const deckCode = Cards.deckCode(seed, cards);
    const printLabel = cleanLabel(label);
    const title = receiptsOnly ? receiptTitle(cards.length, code) : pdfTitle(cards.length, code);

    const objects = [];
    const add = body => {
      objects.push(body);
      return objects.length;
    };

    add('<< /Type /Catalog /Pages 2 0 R >>');
    add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    add(`<< /Title (${pdfString(title)}) /Author (Bingo) /Producer (Bingo) /Subject (Bingo deck ${pdfString(deckCode)}) >>`);

    const payload = SEED_MARKER + JSON.stringify({
      v: DECK_VERSION,
      seed,
      count: cards.length,
      theme: themeId,
      orientation: orientationId,
      lang: code,
      checksum,
      label: printLabel || undefined,
    });
    const seedNumber = add(`<< /Length ${payload.length} >>\nstream\n${payload}\nendstream`);
    objects[0] = `<< /Type /Catalog /Pages 2 0 R /BingoSeed ${seedNumber} 0 R >>`;

    const qrImages = [];
    if (receiptsOnly) {
      if (!Qr) throw new Error('QR module is unavailable.');
      for (let index = 0; index < cards.length; index += 1) {
        const qr = Qr.encode(receiptLink(deckCode, index + 1));
        const stream = qrStream(qr);
        qrImages.push(add(
          `<< /Type /XObject /Subtype /Image /Width ${qr.size} /Height ${qr.size} /ImageMask true ` +
          `/Decode [1 0] /BitsPerComponent 1 /Filter /ASCIIHexDecode /Length ${stream.length} >>\n` +
          `stream\n${stream}\nendstream`
        ));
      }
    }

    const kids = [];
    if (!receiptsOnly) {
      for (let page = 0; page < cardPageCount; page += 1) {
        const pageCards = cards.slice(page * cardsPerPage, (page + 1) * cardsPerPage);
        const content = pageContent(pageCards, page * cardsPerPage, palette, deckCode, printLabel, layout);
        const contentNumber = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
        const pageNumber = add(
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${layout.pageW} ${layout.pageH}] ` +
          `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNumber} 0 R >>`
        );
        kids.push(pageNumber);
      }
    }

    if (receiptsOnly) {
      const receiptPageCount = Math.ceil(cards.length / RECEIPTS_PER_PAGE);
      for (let page = 0; page < receiptPageCount; page += 1) {
        const start = page * RECEIPTS_PER_PAGE;
        const pageCards = cards.slice(start, start + RECEIPTS_PER_PAGE);
        const content = receiptPageContent(pageCards.length, start, labels, palette, deckCode, printLabel);
        const contentNumber = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
        const xobjects = pageCards.map((card, index) => `/Im${index + 1} ${qrImages[start + index]} 0 R`).join(' ');
        const pageNumber = add(
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
          `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${xobjects} >> >> /Contents ${contentNumber} 0 R >>`
        );
        kids.push(pageNumber);
      }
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

  function pageContent(cards, startIndex, palette, deckCode, label, layout) {
    const lines = ['q'];
    const { paper, ink, accent, band, hair, border, cut } = themeColors(palette);
    const { pageW, pageH, vertical } = layout;
    const cardW = (pageW - MARGIN * 2) / layout.columns;
    const cardH = (pageH - MARGIN * 2) / layout.rows;
    const columns = Math.min(cards.length, layout.columns);
    const rows = Math.ceil(cards.length / layout.columns);
    const gridTop = pageH - MARGIN;
    const gridBottom = gridTop - rows * cardH;
    const gridRight = MARGIN + columns * cardW;

    // Shared information stub, drawn in its own reading frame. The horizontal card rotates it 90 degrees.
    const drawInfoStrip = (length, height, cardNumber) => {
      const side = 9;
      const row1 = height - 15;
      const row2 = 8.8;
      const mark = 9;
      const siteSize = 10;
      const siteX = side + brandMarkWidth(mark) + 4;
      const fine = mix(ink, paper, 0.34);
      const codeInk = mix(ink, paper, 0.2);
      lines.push(brandMark(side, row1 - 1.5, mark, accent));
      lines.push(text(`/F2 ${siteSize} Tf`, ink, siteX, row1, SITE));

      if (label) {
        const fitted = fitText(label, 6.4, Math.max(24, length - side - siteX - textWidth(SITE, siteSize) - 18));
        const labelX = length - side - textWidth(fitted.value, fitted.size);
        lines.push(text(`/F2 ${n(fitted.size)} Tf`, accent, labelX, row1, fitted.value));
      }

      const prefix = 'C.';
      const prefixSize = 8;
      const prefixW = textWidth(prefix, prefixSize, HELVETICA_WIDTHS);
      lines.push(text(`/F1 ${prefixSize} Tf`, fine, side, row2, prefix));
      const numberText = String(cardNumber).padStart(2, '0');
      const numberSize = 18;
      lines.push(text(`/F2 ${numberSize} Tf`, ink, side + prefixW + 1.8, row2, numberText));

      const codeSize = 6.2;
      const codeW = textWidth(deckCode, codeSize, HELVETICA_WIDTHS);
      lines.push(text(`/F1 ${codeSize} Tf`, codeInk, length - side - codeW, row2, deckCode));
    };

    cards.forEach((card, index) => {
      const cardNumber = startIndex + index + 1;
      const row = Math.floor(index / layout.columns);
      const column = index % layout.columns;
      const left = MARGIN + column * cardW;
      const top = gridTop - row * cardH;
      const bottom = top - cardH;
      const right = left + cardW;
      const tableX = left + CARD_PAD;
      const tableTop = top - CARD_PAD;
      let tableW = cardW - CARD_PAD * 2;
      let tableBottom = bottom + CARD_PAD;

      lines.push(color(paper, false));
      lines.push(`${n(left)} ${n(bottom)} ${n(cardW)} ${n(cardH)} re f`);

      if (vertical) {
        const bandTop = bottom + CARD_STRIP;
        lines.push(color(band, false));
        lines.push(`${n(left)} ${n(bottom)} ${n(cardW)} ${n(CARD_STRIP)} re f`);
        dashedLine(lines, left + 4, bandTop, right - 4, bandTop, border, 0.5);
        lines.push(`q 1 0 0 1 ${n(left)} ${n(bottom)} cm`);
        drawInfoStrip(cardW, CARD_STRIP, cardNumber);
        lines.push('Q');
        tableBottom = bandTop + 5;
      } else {
        const stripX = right - CARD_STRIP;
        lines.push(color(band, false));
        lines.push(`${n(stripX)} ${n(bottom)} ${n(CARD_STRIP)} ${n(cardH)} re f`);
        dashedLine(lines, stripX, bottom + 4, stripX, top - 4, border, 0.5);
        lines.push(`q 0 1 -1 0 ${n(right)} ${n(bottom)} cm`);
        drawInfoStrip(cardH, CARD_STRIP, cardNumber);
        lines.push('Q');
        tableW = stripX - tableX - 5;
      }

      const tableH = tableTop - tableBottom;
      lines.push('0.9 w');
      lines.push(color(border, true));
      lines.push(`${n(tableX)} ${n(tableBottom)} ${n(tableW)} ${n(tableH)} re S`);

      lines.push('0.4 w');
      lines.push(color(hair, true));
      const columnCount = vertical ? 3 : 9;
      const rowCount = vertical ? 9 : 3;
      const cellW = tableW / columnCount;
      const cellH = tableH / rowCount;
      for (let c = 1; c < columnCount; c += 1) {
        const x = tableX + c * cellW;
        lines.push(`${n(x)} ${n(tableBottom)} m ${n(x)} ${n(tableTop)} l S`);
      }
      for (let r = 1; r < rowCount; r += 1) {
        const y = tableTop - r * cellH;
        lines.push(`${n(tableX)} ${n(y)} m ${n(tableX + tableW)} ${n(y)} l S`);
      }

      card.forEach((cardRow, cardRowIndex) => {
        cardRow.forEach((value, cardColumnIndex) => {
          if (value === null) return;
          const gridRow = vertical ? cardColumnIndex : cardRowIndex;
          const gridColumn = vertical ? cardRowIndex : cardColumnIndex;
          const digits = String(value).length;
          const width = (DIGIT_WIDTH / 1000) * NUMBER_SIZE * digits;
          const x = tableX + gridColumn * cellW + cellW / 2 - width / 2;
          const y = tableTop - gridRow * cellH - cellH / 2 - NUMBER_SIZE * 0.35;
          lines.push(text(`/F2 ${NUMBER_SIZE} Tf`, ink, x, y, String(value)));
        });
      });
    });

    // One continuous cut grid: adjacent cards share a line, cut at its center.
    lines.push(`${n(CUT_WIDTH)} w`);
    lines.push(color(cut, true));
    for (let column = 0; column <= columns; column += 1) {
      const x = MARGIN + column * cardW;
      lines.push(`${n(x)} ${n(gridBottom)} m ${n(x)} ${n(gridTop)} l S`);
    }
    for (let row = 0; row <= rows; row += 1) {
      const y = gridTop - row * cardH;
      lines.push(`${n(MARGIN)} ${n(y)} m ${n(gridRight)} ${n(y)} l S`);
    }

    lines.push('Q');
    return lines.join('\n');
  }

  function receiptPageContent(count, startIndex, labels, palette, deckCode, label) {
    const lines = ['q'];
    const colors = {
      border: mix(palette.grid, palette.accent, 0.32),
      muted: mix(palette.numberInk, palette.cell, 0.36),
      cut: mix(palette.numberInk, palette.cell, 0.18),
    };
    const rows = Math.ceil(count / RECEIPT_COLUMNS);
    const columns = Math.min(count, RECEIPT_COLUMNS);
    const gridRight = RECEIPT_MARGIN + columns * RECEIPT_W;
    const gridBottom = PAGE_H - RECEIPT_MARGIN - rows * RECEIPT_H;

    for (let index = 0; index < count; index += 1) {
      const row = Math.floor(index / RECEIPT_COLUMNS);
      const column = index % RECEIPT_COLUMNS;
      const left = RECEIPT_MARGIN + column * RECEIPT_W;
      const top = PAGE_H - RECEIPT_MARGIN - row * RECEIPT_H;
      receiptContent(lines, left, top, startIndex + index + 1, labels, palette, colors, deckCode, label, `Im${index + 1}`);
    }

    lines.push('1 w');
    lines.push(color(colors.cut, true));
    for (let column = 0; column <= columns; column += 1) {
      const x = RECEIPT_MARGIN + column * RECEIPT_W;
      lines.push(`${n(x)} ${n(gridBottom)} m ${n(x)} ${n(PAGE_H - RECEIPT_MARGIN)} l S`);
    }
    for (let row = 0; row <= rows; row += 1) {
      const y = PAGE_H - RECEIPT_MARGIN - row * RECEIPT_H;
      lines.push(`${n(RECEIPT_MARGIN)} ${n(y)} m ${n(gridRight)} ${n(y)} l S`);
    }

    lines.push('Q');
    return lines.join('\n');
  }

  // Vertical offsets assume the current 3x4 A4 cell height; recheck them with RECEIPT_H if the grid changes.
  function receiptContent(lines, left, top, cardNumber, labels, palette, colors, deckCode, label, imageName) {
    const right = left + RECEIPT_W;
    const pad = 9;
    const bodyTop = top - 30;
    const qrX = left + pad;
    const qrY = bodyTop - RECEIPT_QR_PANEL;
    const columnX = qrX + RECEIPT_QR_PANEL + pad;
    const columnW = right - pad - columnX;

    lines.push(brandMark(left + pad, top - 19, 8.4, palette.accent));
    lines.push(text('/F2 9.5 Tf', palette.accent, left + pad + 11, top - 16.3, 'bingo'));
    const receiptLabel = `${labels.receipt} ${receiptNumber(cardNumber)}`;
    const receiptWidth = textWidth(receiptLabel, 7);
    lines.push(text('/F2 7 Tf', colors.muted, right - pad - receiptWidth, top - 16.3, receiptLabel));

    lines.push('0.4 w');
    lines.push(color(colors.border, true));
    lines.push(`${n(qrX)} ${n(qrY)} ${n(RECEIPT_QR_PANEL)} ${n(RECEIPT_QR_PANEL)} re S`);
    lines.push('q');
    lines.push(`${n(RECEIPT_QR)} 0 0 ${n(RECEIPT_QR)} ${n(qrX + 9)} ${n(qrY + 9)} cm`);
    lines.push(color(palette.numberInk, false));
    lines.push(`/${imageName} Do`);
    lines.push('Q');

    lines.push(text('/F1 5.2 Tf', colors.muted, columnX, bodyTop - 4, labels.cardCaption));
    lines.push(text('/F2 26 Tf', palette.numberInk, columnX, bodyTop - 26, receiptNumber(cardNumber)));
    if (label) {
      lines.push(text('/F1 5.1 Tf', colors.muted, columnX, bodyTop - 38, labels.labelCaption));
      const fitted = fitText(label, 6, columnW);
      lines.push(text(`/F2 ${fitted.size} Tf`, palette.accent, columnX, bodyTop - 45, fitted.value));
    }

    const codeTop = top - 130;
    lines.push(text('/F1 5.1 Tf', colors.muted, left + pad, codeTop, labels.codeCaption));
    lines.push(text('/F1 5.2 Tf', palette.numberInk, left + pad, codeTop - 6.5, deckCode));
    lines.push(text('/F1 5.2 Tf', colors.muted, left + pad, codeTop - 14.5, labels.scan));

    dashedLine(lines, left + pad, top - 158, right - pad, top - 158, colors.border, 0.45);
    lines.push(text('/F1 5.1 Tf', colors.muted, left + pad, top - 166.5, labels.signature));
    const dateWidth = textWidth(labels.date, 5.1, HELVETICA_WIDTHS);
    lines.push(text('/F1 5.1 Tf', colors.muted, right - pad - dateWidth, top - 166.5, labels.date));
    lines.push('0.5 w');
    lines.push(color(colors.border, true));
    lines.push(`${n(left + pad)} ${n(top - 171)} m ${n(left + pad + 82)} ${n(top - 171)} l S`);
    lines.push(`${n(right - pad - 42)} ${n(top - 171)} m ${n(right - pad)} ${n(top - 171)} l S`);

    lines.push(text('/F1 5.2 Tf', colors.muted, left + pad, top - 184, 'Bingo / 1-90'));
    const siteWidth = textWidth(SITE, 5.2, HELVETICA_WIDTHS);
    lines.push(brandMark(right - pad - siteWidth - 9, top - 187.5, 5.5, palette.accent));
    lines.push(text('/F1 5.2 Tf', colors.muted, right - pad - siteWidth, top - 184, SITE));
  }

  function receiptLink(deckCode, cardNumber) {
    return `https://${SITE}/cards.html?seed=${deckCode}&card=${cardNumber}`;
  }

  function receiptNumber(cardNumber) {
    return String(cardNumber).padStart(3, '0');
  }

  function qrStream(qr) {
    const bytesPerRow = Math.ceil(qr.size / 8);
    let hex = '';
    for (let row = 0; row < qr.size; row += 1) {
      const rowBytes = new Uint8Array(bytesPerRow);
      for (let column = 0; column < qr.size; column += 1) {
        if (qr.modules[row][column]) rowBytes[column >> 3] |= 0x80 >> (column & 7);
      }
      for (const value of rowBytes) hex += value.toString(16).padStart(2, '0');
    }
    return `${hex}>`;
  }

  function fitText(value, size, maxWidth) {
    const source = String(value);
    if (textWidth(source, size) <= maxWidth) return { value: source, size };
    for (let candidate = size - 0.2; candidate >= 4.6; candidate -= 0.2) {
      if (textWidth(source, candidate) <= maxWidth) return { value: source, size: candidate };
    }
    let shortened = source;
    while (shortened.length > 3 && textWidth(`${shortened}...`, 4.6) > maxWidth) {
      shortened = shortened.slice(0, -1);
    }
    return { value: `${shortened}...`, size: 4.6 };
  }

  function dashedLine(lines, x1, y1, x2, y2, rgb, width) {
    lines.push(`${n(width)} w`);
    lines.push('[2 2] 0 d');
    lines.push(color(rgb, true));
    lines.push(`${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`);
    lines.push('[] 0 d');
  }

  function brandMarkWidth(size) {
    return (180 / 196) * size;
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

  // Derived colors shared by the PDF and the setup previews.
  function themeColors(palette) {
    const paper = palette.cell;
    const ink = palette.numberInk;
    const mono = palette.accent[0] === palette.accent[1] && palette.accent[1] === palette.accent[2];
    const accent = mono ? ink : palette.accent;
    return {
      paper,
      ink,
      accent,
      band: mono ? [246, 246, 246] : mix(paper, accent, 0.06),
      hair: mix(ink, paper, 0.58),
      border: mix(ink, paper, 0.28),
      cut: mix(ink, paper, 0.16),
    };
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

  function textWidth(value, size, widths = BOLD_WIDTHS) {
    let total = 0;
    for (let index = 0; index < value.length; index += 1) {
      const code = value.charCodeAt(index);
      total += code >= 32 && code <= 126 ? widths[code - 32] : 556;
    }
    return (total * size) / 1000;
  }

  function pdfString(value) {
    return String(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  function pdfTitle(count, lang) {
    return `Bingo - ${count} ${LABELS[resolveLang(lang)].title}`;
  }

  function receiptTitle(count, lang) {
    return `Bingo - ${count} ${LABELS[resolveLang(lang)].receipts}`;
  }

  function fileSlug(label = '') {
    return cleanLabel(label)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32);
  }

  function pdfFilename(count, label = '') {
    const slug = fileSlug(label);
    return `bingo-cartelle-${count}${slug ? `-${slug}` : ''}.pdf`;
  }

  function receiptFilename(count, label = '') {
    const slug = fileSlug(label);
    return `bingo-ricevute-${count}${slug ? `-${slug}` : ''}.pdf`;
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
      orientation: resolveOrientation(data.orientation),
      seed: data.seed,
      lang: resolveLang(data.lang),
      label: cleanLabel(data.label),
    };
  }

  const api = {
    MAX_LABEL,
    THEMES,
    THEME_IDS,
    DEFAULT_ORIENTATION,
    resolveOrientation,
    themeColors,
    cleanLabel,
    buildPdf,
    buildReceipts,
    receiptLink,
    parseDeck,
    pdfTitle,
    receiptTitle,
    pdfFilename,
    receiptFilename,
  };

  root.BingoPdf = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
