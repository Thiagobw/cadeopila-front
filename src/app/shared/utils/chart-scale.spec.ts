import { niceTicks } from './chart-scale';

function expectSane(r: ReturnType<typeof niceTicks>) {
  expect(Number.isFinite(r.step)).toBe(true);
  expect(Number.isFinite(r.domainMin)).toBe(true);
  expect(Number.isFinite(r.domainMax)).toBe(true);
  for (const t of r.ticks) {
    expect(Number.isFinite(t)).toBe(true);
    expect(Object.is(t, -0)).toBe(false);
  }
  expect(r.ticks).toContain(0);
  expect(r.ticks.length).toBeLessThanOrEqual(12);
  for (let i = 1; i < r.ticks.length; i++) expect(r.ticks[i]).toBeGreaterThan(r.ticks[i - 1]);
  expect(r.domainMin).toBeLessThanOrEqual(0);
  expect(r.domainMax).toBeGreaterThanOrEqual(0);
}

describe('niceTicks', () => {
  it('reproduces the Figma cash-flow scale', () => {
    const r = niceTicks(0, 10601);
    expect(r.step).toBe(3000);
    expect(r.ticks).toEqual([0, 3000, 6000, 9000, 12000]);
    expect(r.domainMin).toBe(0);
    expect(r.domainMax).toBe(12000);
  });

  it('keeps the same ticks when max is exactly 12000', () => {
    const r = niceTicks(0, 12000);
    expect(r.ticks).toEqual([0, 3000, 6000, 9000, 12000]);
    expect(r.domainMax).toBe(12000);
  });

  it('handles max 100 with quarter steps', () => {
    const r = niceTicks(0, 100);
    expect(r.ticks).toEqual([0, 25, 50, 75, 100]);
    expect(r.step).toBe(25);
  });

  it('handles fractional ranges with clean steps', () => {
    const r = niceTicks(0, 0.8);
    expect(r.ticks).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
    expectSane(r);
  });

  it('includes zero when all values are negative', () => {
    const r = niceTicks(-7500, -1000);
    expect(r.domainMax).toBe(0);
    expect(r.domainMin).toBeLessThanOrEqual(-7500);
    expectSane(r);
  });

  it('handles mixed ranges with ticks that are multiples of the step', () => {
    const r = niceTicks(-5000, 10000);
    expectSane(r);
    expect(r.domainMin).toBeLessThanOrEqual(-5000);
    expect(r.domainMax).toBeGreaterThanOrEqual(10000);
    for (const t of r.ticks) expect(Math.abs(t / r.step - Math.round(t / r.step))).toBeLessThan(1e-9);
  });

  it('returns a degenerate scale when everything is zero', () => {
    expect(niceTicks(0, 0)).toEqual({ ticks: [0], domainMin: 0, domainMax: 0, step: 0 });
  });

  it('sanitizes NaN and infinities to zero', () => {
    expect(niceTicks(NaN, NaN)).toEqual({ ticks: [0], domainMin: 0, domainMax: 0, step: 0 });
    const r = niceTicks(-Infinity, Infinity);
    expectSane(r);
  });

  it('survives extreme amplitude without NaN or Infinity', () => {
    const r = niceTicks(-1e308, 1e308);
    expectSane(r);
    expect(r.step).toBeGreaterThan(0);
  });

  it('handles tiny values', () => {
    const r = niceTicks(0, 1e-9);
    expectSane(r);
    expect(r.domainMax).toBeGreaterThanOrEqual(1e-9);
  });

  it('handles huge values', () => {
    const r = niceTicks(0, 1e300);
    expectSane(r);
    expect(r.domainMax).toBeGreaterThanOrEqual(1e300);
  });

  it('never emits -0 and always includes 0 over many ranges', () => {
    const ranges: [number, number][] = [
      [-1, 1],
      [-0.3, 0.7],
      [-1234.5, 99999],
      [0, 1],
      [-1e6, -1],
      [3, 17],
    ];
    for (const [a, b] of ranges) expectSane(niceTicks(a, b));
  });

  it('limits the tick count to 12 even with large targetIntervals', () => {
    const r = niceTicks(0, 1000, 50);
    expect(r.ticks.length).toBeLessThanOrEqual(12);
    expectSane(r);
  });

  describe('subnormal and tiny magnitudes', () => {
    const cases: [number, number][] = [
      [0, 5e-324],
      [0, 2e-323],
      [-5e-324, 5e-324],
      [0, 1e-320],
    ];
    for (const [a, b] of cases) {
      it(`terminates with a finite degenerate scale for niceTicks(${a}, ${b})`, () => {
        const r = niceTicks(a, b);
        expectSane(r);
        expect(r.ticks.length).toBeGreaterThanOrEqual(1);
        expect(r).toEqual({ ticks: [0], domainMin: 0, domainMax: 0, step: 0 });
      });
    }

    it('still produces clean finite ticks just above the 1e-300 boundary', () => {
      const r = niceTicks(0, 1e-299);
      expectSane(r);
      expect(r.step).toBeGreaterThan(0);
      expect(r.ticks.length).toBeGreaterThan(1);
      expect(r.domainMax).toBeGreaterThanOrEqual(1e-299);
    });
  });
});
