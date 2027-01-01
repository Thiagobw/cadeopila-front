import { EXPENSE_ANALYSIS_MOCK as mock } from './expense-analysis.mock';
import { groupTotals, resultCents, totalExpensesCents } from './expense-analysis.utils';

const DAILY_OTHER_DAYS_TOTAL = 316500;

describe('EXPENSE_ANALYSIS_MOCK', () => {
  it('cabecalho do mes e valores base', () => {
    expect(mock.year).toBe(2026);
    expect(mock.month).toBe(12);
    expect(mock.monthLabel).toBe('Dezembro de 2026');
    expect(mock.depositsCents).toBe(998000);
    expect(mock.fixedExpensesCents).toBe(301500);
  });

  it('grupos na ordem do Figma, com tons', () => {
    expect(mock.groups.map((g) => [g.id, g.name, g.tone])).toEqual([
      ['essential', 'Essencial', 'dark'],
      ['debts', 'Dívidas e imprevistos', 'accent'],
      ['lifestyle', 'Estilo de vida', 'secondary'],
      ['financial-health', 'Saúde financeira', 'primary'],
    ]);
  });

  it('soma por grupo e exata', () => {
    expect(groupTotals(mock.groups, mock.categories).map((g) => g.amountCents)).toEqual([
      349130, 74600, 59270, 45000,
    ]);
  });

  it('soma das categorias e 528000', () => {
    expect(mock.categories.reduce((s, c) => s + c.amountCents, 0)).toBe(528000);
    expect(totalExpensesCents(mock.categories)).toBe(528000);
  });

  it('serie diaria soma o mesmo total derivado das categorias', () => {
    const daily = mock.daily.reduce((s, d) => s + d.amountCents, 0);
    expect(daily).toBe(528000);
    expect(daily).toBe(totalExpensesCents(mock.categories));
  });

  it('tem 31 dias unicos, crescentes, de 1 a 31', () => {
    expect(mock.daily).toHaveLength(31);
    expect(mock.daily.map((d) => d.day)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
  });

  it('dia 6 e pico unico de 211500 e os demais somam 316500', () => {
    const day6 = mock.daily.find((d) => d.day === 6);
    expect(day6?.amountCents).toBe(211500);
    expect(mock.daily.filter((d) => d.day !== 6).every((d) => d.amountCents < 211500)).toBe(true);
    expect(
      mock.daily.filter((d) => d.day !== 6).reduce((s, d) => s + d.amountCents, 0),
    ).toBe(DAILY_OTHER_DAYS_TOTAL);
  });

  it('dia 31 e zero', () => {
    expect(mock.daily.find((d) => d.day === 31)?.amountCents).toBe(0);
  });

  it('resultado do mes e 470000', () => {
    expect(resultCents(mock.depositsCents, totalExpensesCents(mock.categories))).toBe(470000);
  });

  it('todos os amountCents sao inteiros nao negativos', () => {
    for (const v of [...mock.categories, ...mock.daily].map((x) => x.amountCents)) {
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
    }
  });

  it('cada categoria referencia um grupo existente', () => {
    const ids = new Set(mock.groups.map((g) => g.id));
    expect(mock.categories.every((c) => ids.has(c.groupId))).toBe(true);
  });
});
