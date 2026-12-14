(function (root) {
  'use strict';

  // Version 4-L fits every receipt link (at most 78 bytes) in one RS block.
  const VERSION = 4;
  const SIZE = 17 + VERSION * 4;
  const DATA_CODEWORDS = 80;
  const ECC_CODEWORDS = 20;
  const MAX_BYTES = 78;
  const EC_LEVEL_BITS = 1;
  const ALIGNMENT_CENTER = 26;
  const DARK_MODULE_ROW = SIZE - 8;
  const DARK_MODULE_COL = 8;
  const FINDER_PATTERN = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const FINDER_PATTERN_REVERSED = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];

  const GF = buildGaloisField();
  const GENERATOR = buildGenerator(ECC_CODEWORDS);

  function encode(value, options = {}) {
    const bytes = new TextEncoder().encode(String(value == null ? '' : value));
    if (!bytes.length) throw new RangeError('QR payload is empty.');
    if (bytes.length > MAX_BYTES) throw new RangeError(`QR payload must be at most ${MAX_BYTES} bytes.`);
    if (options.mask != null && (!Number.isInteger(options.mask) || options.mask < 0 || options.mask > 7)) {
      throw new RangeError('QR mask must be an integer from 0 to 7.');
    }

    const data = buildData(bytes);
    const codewords = new Uint8Array(DATA_CODEWORDS + ECC_CODEWORDS);
    codewords.set(data);
    codewords.set(reedSolomon(data), DATA_CODEWORDS);

    const base = buildBase(codewords);
    let mask = options.mask;
    let modules;

    if (mask == null) {
      let bestPenalty = Infinity;
      for (let candidate = 0; candidate < 8; candidate += 1) {
        const candidateModules = withMask(base, candidate);
        const penalty = score(candidateModules);
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          mask = candidate;
          modules = candidateModules;
        }
      }
    } else {
      modules = withMask(base, mask);
    }

    return {
      version: VERSION,
      size: SIZE,
      ecLevel: 'L',
      mask,
      modules: toRows(modules),
    };
  }

  function buildData(bytes) {
    const bits = [];
    pushBits(bits, 0b0100, 4);
    pushBits(bits, bytes.length, 8);
    for (const byte of bytes) pushBits(bits, byte, 8);

    const capacity = DATA_CODEWORDS * 8;
    for (let i = 0; i < 4 && bits.length < capacity; i += 1) bits.push(0);
    while (bits.length % 8) bits.push(0);

    const data = new Uint8Array(DATA_CODEWORDS);
    for (let i = 0; i < bits.length / 8; i += 1) {
      let byte = 0;
      for (let bit = 0; bit < 8; bit += 1) byte = (byte << 1) | bits[i * 8 + bit];
      data[i] = byte;
    }

    let pad = 0xEC;
    for (let i = bits.length / 8; i < DATA_CODEWORDS; i += 1) {
      data[i] = pad;
      pad = pad === 0xEC ? 0x11 : 0xEC;
    }
    return data;
  }

  function pushBits(target, value, length) {
    for (let bit = length - 1; bit >= 0; bit -= 1) target.push((value >> bit) & 1);
  }

  function buildGaloisField() {
    const exp = new Uint8Array(512);
    const log = new Uint8Array(256);
    let value = 1;
    for (let i = 0; i < 255; i += 1) {
      exp[i] = value;
      log[value] = i;
      value <<= 1;
      if (value & 0x100) value ^= 0x11D;
    }
    for (let i = 255; i < exp.length; i += 1) exp[i] = exp[i - 255];
    return { exp, log };
  }

  function multiply(left, right) {
    if (!left || !right) return 0;
    return GF.exp[GF.log[left] + GF.log[right]];
  }

  function buildGenerator(degree) {
    let polynomial = [1];
    for (let i = 0; i < degree; i += 1) {
      const next = new Uint8Array(polynomial.length + 1);
      for (let j = 0; j < polynomial.length; j += 1) {
        next[j] ^= polynomial[j];
        next[j + 1] ^= multiply(polynomial[j], GF.exp[i]);
      }
      polynomial = next;
    }
    return polynomial;
  }

  function reedSolomon(data) {
    const buffer = new Uint8Array(data.length + ECC_CODEWORDS);
    buffer.set(data);
    for (let i = 0; i < data.length; i += 1) {
      const factor = buffer[i];
      if (!factor) continue;
      for (let j = 1; j <= ECC_CODEWORDS; j += 1) {
        buffer[i + j] ^= multiply(GENERATOR[j], factor);
      }
    }
    return buffer.slice(data.length);
  }

  function buildBase(codewords) {
    const modules = new Uint8Array(SIZE * SIZE);
    const reserved = new Uint8Array(SIZE * SIZE);

    const set = (row, column, dark) => {
      if (row < 0 || row >= SIZE || column < 0 || column >= SIZE) return;
      const index = row * SIZE + column;
      modules[index] = dark ? 1 : 0;
      reserved[index] = 1;
    };

    const drawFinder = (row, column) => {
      for (let r = -1; r <= 7; r += 1) {
        for (let c = -1; c <= 7; c += 1) {
          const dark = r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
            (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          set(row + r, column + c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, SIZE - 7);
    drawFinder(SIZE - 7, 0);

    for (let r = -2; r <= 2; r += 1) {
      for (let c = -2; c <= 2; c += 1) {
        set(ALIGNMENT_CENTER + r, ALIGNMENT_CENTER + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
      }
    }

    for (let i = 8; i < SIZE - 8; i += 1) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }

    // Reserve both format-information copies and the fixed dark module.
    for (let i = 0; i <= 8; i += 1) {
      if (i === 6) continue;
      set(8, i, false);
      set(i, 8, false);
    }
    for (let i = 0; i < 8; i += 1) set(8, SIZE - 1 - i, false);
    for (let i = 0; i < 7; i += 1) set(SIZE - 1 - i, 8, false);
    set(DARK_MODULE_ROW, DARK_MODULE_COL, true);

    let bitIndex = 0;
    const totalBits = codewords.length * 8;
    for (let right = SIZE - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let vertical = 0; vertical < SIZE; vertical += 1) {
        const row = upward ? SIZE - 1 - vertical : vertical;
        for (let offset = 0; offset < 2; offset += 1) {
          const column = right - offset;
          const index = row * SIZE + column;
          if (reserved[index] || bitIndex >= totalBits) continue;
          modules[index] = (codewords[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1;
          bitIndex += 1;
        }
      }
    }

    return { modules, reserved };
  }

  function withMask(base, mask) {
    const modules = base.modules.slice();
    for (let row = 0; row < SIZE; row += 1) {
      for (let column = 0; column < SIZE; column += 1) {
        const index = row * SIZE + column;
        if (!base.reserved[index] && maskApplies(mask, row, column)) modules[index] ^= 1;
      }
    }
    drawFormat(modules, mask);
    return modules;
  }

  function maskApplies(mask, row, column) {
    switch (mask) {
      case 0: return (row + column) % 2 === 0;
      case 1: return row % 2 === 0;
      case 2: return column % 3 === 0;
      case 3: return (row + column) % 3 === 0;
      case 4: return (Math.floor(row / 2) + Math.floor(column / 3)) % 2 === 0;
      case 5: return ((row * column) % 2) + ((row * column) % 3) === 0;
      case 6: return (((row * column) % 2) + ((row * column) % 3)) % 2 === 0;
      default: return (((row + column) % 2) + ((row * column) % 3)) % 2 === 0;
    }
  }

  function formatBits(mask) {
    const data = (EC_LEVEL_BITS << 3) | mask;
    let remainder = data;
    for (let i = 0; i < 10; i += 1) remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
    return ((data << 10) | remainder) ^ 0x5412;
  }

  function drawFormat(modules, mask) {
    const bits = formatBits(mask);
    const bit = index => (bits >> index) & 1;
    const set = (row, column, dark) => {
      modules[row * SIZE + column] = dark ? 1 : 0;
    };

    for (let i = 0; i <= 5; i += 1) set(i, 8, bit(i));
    set(7, 8, bit(6));
    set(8, 8, bit(7));
    set(8, 7, bit(8));
    for (let i = 9; i < 15; i += 1) set(8, 14 - i, bit(i));

    for (let i = 0; i < 8; i += 1) set(8, SIZE - 1 - i, bit(i));
    for (let i = 8; i < 15; i += 1) set(SIZE - 15 + i, 8, bit(i));
    set(DARK_MODULE_ROW, DARK_MODULE_COL, true);
  }

  function score(modules) {
    let penalty = 0;
    const at = (row, column) => modules[row * SIZE + column];

    for (let row = 0; row < SIZE; row += 1) {
      let run = 1;
      for (let column = 1; column < SIZE; column += 1) {
        if (at(row, column) === at(row, column - 1)) run += 1;
        else {
          if (run >= 5) penalty += run - 2;
          run = 1;
        }
      }
      if (run >= 5) penalty += run - 2;
    }
    for (let column = 0; column < SIZE; column += 1) {
      let run = 1;
      for (let row = 1; row < SIZE; row += 1) {
        if (at(row, column) === at(row - 1, column)) run += 1;
        else {
          if (run >= 5) penalty += run - 2;
          run = 1;
        }
      }
      if (run >= 5) penalty += run - 2;
    }

    for (let row = 0; row < SIZE - 1; row += 1) {
      for (let column = 0; column < SIZE - 1; column += 1) {
        const value = at(row, column);
        if (at(row, column + 1) === value && at(row + 1, column) === value && at(row + 1, column + 1) === value) {
          penalty += 3;
        }
      }
    }

    for (let row = 0; row < SIZE; row += 1) {
      for (let column = 0; column <= SIZE - 11; column += 1) {
        if (matches(at, row, column, 1, 0, FINDER_PATTERN)) penalty += 40;
        if (matches(at, row, column, 1, 0, FINDER_PATTERN_REVERSED)) penalty += 40;
      }
    }
    for (let column = 0; column < SIZE; column += 1) {
      for (let row = 0; row <= SIZE - 11; row += 1) {
        if (matches(at, row, column, 0, 1, FINDER_PATTERN)) penalty += 40;
        if (matches(at, row, column, 0, 1, FINDER_PATTERN_REVERSED)) penalty += 40;
      }
    }

    let dark = 0;
    for (const module of modules) dark += module;
    const total = SIZE * SIZE;
    penalty += Math.floor(Math.abs(dark / total - 0.5) * 20) * 10;
    return penalty;
  }

  function matches(at, row, column, rowStep, columnStep, pattern) {
    for (let i = 0; i < pattern.length; i += 1) {
      if (at(row + rowStep * i, column + columnStep * i) !== pattern[i]) return false;
    }
    return true;
  }

  function toRows(modules) {
    const rows = [];
    for (let row = 0; row < SIZE; row += 1) {
      const values = [];
      for (let column = 0; column < SIZE; column += 1) values.push(modules[row * SIZE + column] === 1);
      rows.push(values);
    }
    return rows;
  }

  const api = {
    MAX_BYTES,
    SIZE,
    VERSION,
    encode,
  };

  root.BingoQr = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
