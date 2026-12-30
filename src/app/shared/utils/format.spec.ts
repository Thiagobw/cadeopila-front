import { formatCompactNumber, formatCurrencyBRL, formatDateBR, formatPercent } from './format';

const NBSP = ' ';
const MINUS = '−';

describe('formatCurrencyBRL', () => {
  it('formats positive values with NBSP after R$', () => {
    expect(formatCurrencyBRL(248.9)).toBe(`R$${NBSP}248,90`);
  });

  it('formats thousands and millions with dot separators', () => {
    expect(formatCurrencyBRL(12450.9)).toBe(`R$${NBSP}12.450,90`);
    expect(formatCurrencyBRL(1234567.89)).toBe(`R$${NBSP}1.234.567,89`);
  });

  it('prefixes negatives with U+2212 followed by NBSP', () => {
    const out = formatCurrencyBRL(-248.9);
    expect(out).toBe(`${MINUS}${NBSP}R$${NBSP}248,90`);
    expect(out.charCodeAt(0)).toBe(0x2212);
    expect(out).not.toContain('-');
  });

  it('adds a plus prefix to positives only when signed', () => {
    expect(formatCurrencyBRL(10, { signed: true })).toBe(`+${NBSP}R$${NBSP}10,00`);
    expect(formatCurrencyBRL(10)).toBe(`R$${NBSP}10,00`);
    expect(formatCurrencyBRL(-10, { signed: true })).toBe(`${MINUS}${NBSP}R$${NBSP}10,00`);
  });

  it('shows no sign for zero, -0 and values rounding to 0,00', () => {
    const zero = `R$${NBSP}0,00`;
    expect(formatCurrencyBRL(0)).toBe(zero);
    expect(formatCurrencyBRL(-0)).toBe(zero);
    expect(formatCurrencyBRL(-0.001)).toBe(zero);
    expect(formatCurrencyBRL(0.004, { signed: true })).toBe(zero);
    expect(formatCurrencyBRL(0, { signed: true })).toBe(zero);
  });

  it('returns an em dash for non-finite values', () => {
    expect(formatCurrencyBRL(NaN)).toBe('—');
    expect(formatCurrencyBRL(Infinity)).toBe('—');
    expect(formatCurrencyBRL(-Infinity)).toBe('—');
  });

  it('never contains a regular space or a narrow NBSP', () => {
    for (const v of [0, 1, -1, 12450.9, -1234567.89]) {
      const out = formatCurrencyBRL(v, { signed: true });
      expect(out).not.toContain(' ');
      expect(out).not.toContain(' ');
    }
  });
});

describe('formatPercent', () => {
  it('uses one decimal place with comma by default', () => {
    expect(formatPercent(12.1)).toBe('12,1%');
    expect(formatPercent(66.1)).toBe('66,1%');
    expect(formatPercent(5)).toBe('5,0%');
  });

  it('honors fractionDigits (0 digits)', () => {
    expect(formatPercent(66.1, { fractionDigits: 0 })).toBe('66%');
    expect(formatPercent(12.345, { fractionDigits: 2 })).toBe('12,35%');
  });

  it('uses U+2212 for negatives', () => {
    const out = formatPercent(-8.7);
    expect(out).toBe(`${MINUS}8,7%`);
    expect(out.charCodeAt(0)).toBe(0x2212);
  });

  it('adds plus to positives only when signed', () => {
    expect(formatPercent(8.7, { signed: true })).toBe('+8,7%');
    expect(formatPercent(8.7)).toBe('8,7%');
    expect(formatPercent(-8.7, { signed: true })).toBe(`${MINUS}8,7%`);
  });

  it('shows no sign for zero, -0 and values rounding to zero', () => {
    expect(formatPercent(0, { signed: true })).toBe('0,0%');
    expect(formatPercent(-0)).toBe('0,0%');
    expect(formatPercent(-0.01)).toBe('0,0%');
  });

  it('returns an em dash for non-finite values', () => {
    expect(formatPercent(NaN)).toBe('—');
    expect(formatPercent(Infinity)).toBe('—');
  });

  describe('fractionDigits sanitization', () => {
    it('treats negative fractionDigits as 0', () => {
      expect(formatPercent(66.1, { fractionDigits: -1 })).toBe('66%');
    });

    it('clamps fractionDigits above 100 without throwing', () => {
      const out = formatPercent(1.5, { fractionDigits: 150 });
      expect(out.startsWith('1,5')).toBe(true);
      expect(out.endsWith('%')).toBe(true);
      expect(out.split(',')[1].length).toBe(100 + 1);
    });

    it('falls back to the default (1) for NaN', () => {
      expect(formatPercent(12.34, { fractionDigits: NaN })).toBe('12,3%');
    });

    it('falls back to the default (1) for Infinity and -Infinity', () => {
      expect(formatPercent(12.34, { fractionDigits: Infinity })).toBe('12,3%');
      expect(formatPercent(12.34, { fractionDigits: -Infinity })).toBe('12,3%');
    });

    it('truncates fractional fractionDigits', () => {
      expect(formatPercent(12.345, { fractionDigits: 1.9 })).toBe('12,3%');
    });

    it('never throws for odd fractionDigits', () => {
      for (const fractionDigits of [-1, -100, 0.5, 101, 150, 1e9, NaN, Infinity, -Infinity]) {
        expect(() => formatPercent(1.5, { fractionDigits })).not.toThrow();
      }
    });
  });
});

describe('formatDateBR', () => {
  it('formats ISO date-only strings without timezone shift', () => {
    expect(formatDateBR('2026-12-30')).toBe('30/12/2026');
    expect(formatDateBR('2026-01-05')).toBe('05/01/2026');
  });

  it('accepts an ISO datetime prefix by components', () => {
    expect(formatDateBR('2026-12-30T23:59:59Z')).toBe('30/12/2026');
    expect(formatDateBR('2026-01-01T00:00:00-03:00')).toBe('01/01/2026');
  });

  it('formats Date objects using local components', () => {
    expect(formatDateBR(new Date(2026, 11, 30, 23, 30))).toBe('30/12/2026');
    expect(formatDateBR(new Date(2026, 0, 5))).toBe('05/01/2026');
  });

  it('returns an em dash for invalid input', () => {
    expect(formatDateBR(new Date('invalid'))).toBe('—');
    expect(formatDateBR('not-a-date')).toBe('—');
    expect(formatDateBR('')).toBe('—');
    expect(formatDateBR('2026-02-30')).toBe('—');
    expect(formatDateBR('2026-13-01')).toBe('—');
  });
});

describe('formatCompactNumber', () => {
  it('formats zero, -0 and small values without suffix', () => {
    expect(formatCompactNumber(0)).toBe('0');
    expect(formatCompactNumber(-0)).toBe('0');
    expect(formatCompactNumber(999)).toBe('999');
  });

  it('formats thousands with NBSP before "mil"', () => {
    expect(formatCompactNumber(1500)).toBe(`1,5${NBSP}mil`);
    expect(formatCompactNumber(3000)).toBe(`3${NBSP}mil`);
    expect(formatCompactNumber(12000)).toBe(`12${NBSP}mil`);
    expect(formatCompactNumber(2500)).toBe(`2,5${NBSP}mil`);
  });

  it('formats millions and billions', () => {
    expect(formatCompactNumber(1e6)).toBe(`1${NBSP}mi`);
    expect(formatCompactNumber(1e9)).toBe(`1${NBSP}bi`);
  });

  it('prefixes negatives with U+2212 immediately before the body', () => {
    const out = formatCompactNumber(-3000);
    expect(out).toBe(`${MINUS}3${NBSP}mil`);
    expect(out.charCodeAt(0)).toBe(0x2212);
    expect(out).not.toContain('-');
    expect(formatCompactNumber(-999)).toBe(`${MINUS}999`);
  });

  it('shows no sign for values rounding to zero', () => {
    expect(formatCompactNumber(0.04)).toBe('0');
    expect(formatCompactNumber(-0.04)).toBe('0');
  });

  it('honors maximumFractionDigits', () => {
    expect(formatCompactNumber(1550, { maximumFractionDigits: 0 })).toBe(`2${NBSP}mil`);
    expect(formatCompactNumber(1234, { maximumFractionDigits: 2 })).toBe(`1,23${NBSP}mil`);
    expect(formatCompactNumber(1550, { maximumFractionDigits: NaN })).toBe(`1,6${NBSP}mil`);
    expect(formatCompactNumber(1500, { maximumFractionDigits: -5 })).toBe(`2${NBSP}mil`);
    expect(formatCompactNumber(1500, { maximumFractionDigits: 999 })).toBe(`1,5${NBSP}mil`);
  });

  it('returns an em dash for non-finite values', () => {
    expect(formatCompactNumber(NaN)).toBe('—');
    expect(formatCompactNumber(Infinity)).toBe('—');
    expect(formatCompactNumber(-Infinity)).toBe('—');
  });

  it('only uses U+00A0 as whitespace', () => {
    for (const v of [1500, 12000, 1e6, -3000, 2.5e9]) {
      const out = formatCompactNumber(v);
      expect(out).not.toContain(' ');
      expect(out).not.toContain(' ');
      expect(out).not.toMatch(/[^\S ]/);
    }
  });
});
