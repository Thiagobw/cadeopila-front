export interface NiceTicks {
  ticks: number[];
  domainMin: number;
  domainMax: number;
  step: number;
}

// Magnitude limit: keeps `max - min` finite (avoids Infinity/NaN downstream).
const MAX_MAGNITUDE = 1e300;
const MAX_TICKS = 12;
const REL_TOLERANCE = 1e-9;
// 10 is represented as 1 of the next decade, so the sequence is strictly increasing.
const MULTIPLIERS = [1, 2, 2.5, 3, 5] as const;

function sanitize(value: number): number {
  if (!Number.isFinite(value)) return 0;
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
  if (lo === 0 && hi === 0) return { ticks: [0], domainMin: 0, domainMax: 0, step: 0 };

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

  for (;;) {
    const step = MULTIPLIERS[idx] * base;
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
}
