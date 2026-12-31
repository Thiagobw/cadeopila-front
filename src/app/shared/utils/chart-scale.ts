export interface NiceTicks {
  ticks: number[];
  domainMin: number;
  domainMax: number;
  step: number;
}

// Magnitude limit: keeps `max - min` finite (avoids Infinity/NaN downstream).
const MAX_MAGNITUDE = 1e300;
// Magnitude floor: |v| below this is treated as 0 (subnormals underflow `10 ** floor(log10(x))` to 0).
const MIN_MAGNITUDE = 1e-300;
const MAX_TICKS = 12;
// Hard cap on step-search iterations; the legitimate search needs far fewer.
const MAX_ITERATIONS = 64;
const REL_TOLERANCE = 1e-9;
// 10 is represented as 1 of the next decade, so the sequence is strictly increasing.
const MULTIPLIERS = [1, 2, 2.5, 3, 5] as const;

function zeroScale(): NiceTicks {
  return { ticks: [0], domainMin: 0, domainMax: 0, step: 0 };
}

function sanitize(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (Math.abs(value) < MIN_MAGNITUDE) return 0;
  return Math.min(MAX_MAGNITUDE, Math.max(-MAX_MAGNITUDE, value));
}

function clean(value: number): number {
  const rounded = Number(value.toPrecision(12));
  return rounded === 0 ? 0 : rounded;
}

/**
 * Pure "nice" axis scale. The domain always includes 0.
 *
 * step = smallest of {1, 2, 2.5, 3, 5, 10} x 10^floor(log10(rawStep)) that is
 * >= rawStep (relative tolerance 1e-9), where rawStep = (hi - lo) / targetIntervals.
 * Domain = [floor(lo / step) * step, ceil(hi / step) * step]. If that would need
 * more than 12 ticks, the step moves up to the next candidate.
 * All-zero input yields the degenerate scale { ticks: [0], domain 0..0, step 0 }.
 */
export function niceTicks(min: number, max: number, targetIntervals = 4): NiceTicks {
  const lo = Math.min(0, sanitize(min), sanitize(max));
  const hi = Math.max(0, sanitize(min), sanitize(max));
  if ((lo === 0 && hi === 0) || hi - lo < MIN_MAGNITUDE) return zeroScale();

  const intervals = Number.isFinite(targetIntervals) && targetIntervals >= 1 ? targetIntervals : 4;
  const rawStep = (hi - lo) / intervals;

  let base = 10 ** Math.floor(Math.log10(rawStep));
  let idx = 0;
  while (MULTIPLIERS[idx] * base < rawStep * (1 - REL_TOLERANCE)) {
    idx++;
    if (idx === MULTIPLIERS.length) {
      idx = 0;
      base *= 10;
    }
  }

  for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
    const step = MULTIPLIERS[idx] * base;
    // Structural guard: a non-positive or non-finite step would yield NaN/Infinity bounds.
    if (step <= 0 || !Number.isFinite(step)) return zeroScale();
    const kMin = Math.floor(lo / step + REL_TOLERANCE);
    const kMax = Math.ceil(hi / step - REL_TOLERANCE);
    if (kMax - kMin + 1 <= MAX_TICKS || !Number.isFinite(step * 10)) {
      const ticks: number[] = [];
      for (let k = kMin; k <= kMax; k++) ticks.push(clean(k * step));
      return { ticks, domainMin: ticks[0], domainMax: ticks[ticks.length - 1], step: clean(step) };
    }
    idx++;
    if (idx === MULTIPLIERS.length) {
      idx = 0;
      base *= 10;
    }
  }
  return zeroScale();
}
