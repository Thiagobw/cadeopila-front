import { maskDateBR } from './transactions-filters.mask';

describe('maskDateBR', () => {
  it.each([
    ['', ''],
    ['3', '3'],
    ['30', '30'],
    ['301', '30/1'],
    ['3012', '30/12'],
    ['30122', '30/12/2'],
    ['30122026', '30/12/2026'],
    ['30/12/2026', '30/12/2026'],
    ['30/12/2026999', '30/12/2026'],
    ['301220269999', '30/12/2026'],
    ['a1b2', '12'],
    ['abc', ''],
    ['30/', '30'],
    ['30/1', '30/1'],
    ['3/1/2026', '31/20/26'],
  ])('mascara %j como %j', (raw, expected) => {
    expect(maskDateBR(raw)).toBe(expected);
  });

  it('nunca termina com barra', () => {
    for (const raw of ['30', '30/', '30/12', '30/12/', '30122026']) {
      expect(maskDateBR(raw).endsWith('/')).toBe(false);
    }
  });

  it('e idempotente', () => {
    for (const raw of ['30122026', 'a1b2', '301', '30/12/2026999']) {
      const once = maskDateBR(raw);
      expect(maskDateBR(once)).toBe(once);
    }
  });
});
