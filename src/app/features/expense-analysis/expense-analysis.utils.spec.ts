import { formatPercent } from '../../shared/utils/format';
import { EXPENSE_ANALYSIS_MOCK as mock } from './expense-analysis.mock';
import type { DailyExpense, ExpenseCategory, ExpenseGroup } from './expense-analysis.models';
import {
  buildExpenseAnalysisView,
  computeGroupShares,
  daysWithExpenses,
  findPeakDay,
  fixedSharePercent,
  groupTotals,
  incomeUsedPercent,
  rankReviewable,
  resultCents,
  sumCents,
  totalExpensesCents,
} from './expense-analysis.utils';

const G = (id: ExpenseGroup['id'], tone: ExpenseGroup['tone'] = 'dark'): ExpenseGroup => ({
  id,
  name: id,
  tone,
});
const C = (
  name: string,
  groupId: ExpenseCategory['groupId'],
  amountCents: number,
  reviewable = true,
): ExpenseCategory => ({ name, groupId, amountCents, reviewable });
const D = (day: number, amountCents: number): DailyExpense => ({ day, amountCents });

describe('sumCents / totalExpensesCents / groupTotals', () => {
  it('soma itens e lista vazia', () => {
    expect(sumCents([{ amountCents: 100 }, { amountCents: 250 }])).toBe(350);
    expect(sumCents([])).toBe(0);
    expect(totalExpensesCents(mock.categories)).toBe(528000);
  });

  it('totais por grupo na ordem dos grupos', () => {
    expect(groupTotals(mock.groups, mock.categories)).toEqual([
      { id: 'essential', amountCents: 349130 },
      { id: 'debts', amountCents: 74600 },
      { id: 'lifestyle', amountCents: 59270 },
      { id: 'financial-health', amountCents: 45000 },
    ]);
  });
});

describe('computeGroupShares (maior resto)', () => {
  it('mock: 66.12, 14.13, 11.23, 8.52', () => {
    const shares = computeGroupShares(mock.groups, mock.categories);
    expect(shares.map((s) => s.percentBps)).toEqual([6612, 1413, 1123, 852]);
    expect(shares.map((s) => s.percent)).toEqual([66.12, 14.13, 11.23, 8.52]);
    expect(shares.reduce((s, x) => s + (x.percentBps ?? 0), 0)).toBe(10000);
    expect(shares[1]).toMatchObject({ id: 'debts', name: 'Dívidas e imprevistos', amountCents: 74600 });
  });

  it('mock preserva nome e tom do grupo', () => {
    const s = computeGroupShares(mock.groups, mock.categories)[1];
    expect(s.name).toBe('Dívidas e imprevistos');
    expect(s.tone).toBe('accent');
  });

  it('dizima: 3 iguais => 3334/3333/3333, primeiro ganha pela ordem de entrada', () => {
    const groups = [G('essential'), G('debts'), G('lifestyle')];
    const cats = [C('a', 'essential', 100), C('b', 'debts', 100), C('c', 'lifestyle', 100)];
    const shares = computeGroupShares(groups, cats);
    expect(shares.map((s) => s.percentBps)).toEqual([3334, 3333, 3333]);
    expect(shares.reduce((s, x) => s + (x.percentBps ?? 0), 0)).toBe(10000);
  });

  it('empate de resto: maior amountCents vence', () => {
    // total 15: restos iguais (10) para 4, 10 e 1.
    const groups = [G('essential'), G('debts'), G('lifestyle')];
    const cats = [C('a', 'essential', 4), C('b', 'debts', 10), C('c', 'lifestyle', 1)];
    const shares = computeGroupShares(groups, cats);
    // floors 2666+6666+666=9998 -> 2 extras; restos iguais (10) -> maiores amounts: b(10), a(4)
    expect(shares.map((s) => s.percentBps)).toEqual([2667, 6667, 666]);
    expect(shares.reduce((s, x) => s + (x.percentBps ?? 0), 0)).toBe(10000);
  });

  it('total 0: percent null, sem NaN', () => {
    const shares = computeGroupShares([G('essential')], [C('a', 'essential', 0)]);
    expect(shares).toEqual([
      { id: 'essential', name: 'essential', tone: 'dark', amountCents: 0, percentBps: null, percent: null },
    ]);
  });

  it('todos negativos/NaN: null e amountCents 0', () => {
    const groups = [G('essential'), G('debts')];
    const cats = [C('a', 'essential', -500), C('b', 'debts', Number.NaN)];
    const shares = computeGroupShares(groups, cats);
    expect(shares.map((s) => s.percentBps)).toEqual([null, null]);
    expect(shares.map((s) => s.percent)).toEqual([null, null]);
    expect(shares.map((s) => s.amountCents)).toEqual([0, 0]);
  });

  it('item negativo e tratado como 0', () => {
    const groups = [G('essential'), G('debts')];
    const cats = [C('a', 'essential', 100), C('b', 'debts', -50)];
    const shares = computeGroupShares(groups, cats);
    expect(shares.map((s) => s.percentBps)).toEqual([10000, 0]);
    expect(shares[1].amountCents).toBe(0);
  });

  it('lista vazia => []', () => {
    expect(computeGroupShares([], [])).toEqual([]);
  });

  it('grupo sem categoria com total > 0: percentBps 0, percent 0, soma 10000', () => {
    const shares = computeGroupShares([G('essential'), G('debts')], [C('a', 'essential', 100)]);
    expect(shares.map((s) => s.percentBps)).toEqual([10000, 0]);
    expect(shares.map((s) => s.percent)).toEqual([100, 0]);
    expect(shares.reduce((s, x) => s + (x.percentBps ?? 0), 0)).toBe(10000);
  });

  it('categoria com groupId orfao: fora dos grupos, soma dos bps continua 10000', () => {
    const groups = [G('essential'), G('debts')];
    const cats = [C('a', 'essential', 100), C('b', 'debts', 100), C('orfa', 'lifestyle', 50)];
    const shares = computeGroupShares(groups, cats);
    expect(shares.map((s) => s.amountCents)).toEqual([100, 100]);
    expect(shares.map((s) => s.percentBps)).toEqual([5000, 5000]);
    expect(shares.reduce((s, x) => s + (x.percentBps ?? 0), 0)).toBe(10000);
    expect(totalExpensesCents(cats)).toBe(250);
  });
});

describe('taxas', () => {
  it('mock: 52.91 e 57.1', () => {
    expect(incomeUsedPercent(528000, 998000)).toBe(52.91);
    expect(fixedSharePercent(301500, 528000)).toBe(57.1);
  });

  it('formata com 1 casa', () => {
    expect(formatPercent(incomeUsedPercent(528000, 998000) as number, { fractionDigits: 1 })).toBe('52,9%');
    expect(formatPercent(fixedSharePercent(301500, 528000) as number, { fractionDigits: 1 })).toBe('57,1%');
  });

  it('denominador 0 => null', () => {
    expect(incomeUsedPercent(528000, 0)).toBeNull();
    expect(fixedSharePercent(301500, 0)).toBeNull();
  });

  it('numerador 0 => 0', () => {
    expect(fixedSharePercent(0, 528000)).toBe(0);
    expect(incomeUsedPercent(0, 998000)).toBe(0);
  });

  it('denominador negativo/NaN/Infinity => null', () => {
    expect(incomeUsedPercent(100, -1)).toBeNull();
    expect(incomeUsedPercent(100, Number.NaN)).toBeNull();
    expect(fixedSharePercent(100, Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('numerador negativo/NaN/Infinity conta como 0 positivo (nunca -0)', () => {
    expect(Object.is(incomeUsedPercent(-1, 1000000), 0)).toBe(true);
    expect(Object.is(fixedSharePercent(-5, 100000), 0)).toBe(true);
    expect(Object.is(incomeUsedPercent(Number.NaN, 1000), 0)).toBe(true);
    expect(Object.is(incomeUsedPercent(Number.NEGATIVE_INFINITY, 1000), 0)).toBe(true);
    expect(Object.is(incomeUsedPercent(0, 1000), 0)).toBe(true);
  });

  it('sem clamp acima de 100', () => {
    expect(fixedSharePercent(150, 100)).toBe(150);
    expect(incomeUsedPercent(2000, 1000)).toBe(200);
  });

  it('meio-ponto arredonda para cima (half-up)', () => {
    // 1*10000/20000 = 0.5 bps => Math.round => 1 bps => 0.01
    expect(incomeUsedPercent(1, 20000)).toBe(0.01);
  });

  it('resultCents = depositos - despesas', () => {
    expect(resultCents(998000, 528000)).toBe(470000);
    expect(resultCents(100, 250)).toBe(-150);
  });
});

describe('rankReviewable', () => {
  it('mock: top 5 na ordem', () => {
    expect(rankReviewable(mock.categories)).toEqual([
      { name: 'Empréstimo', groupId: 'debts', amountCents: 42000 },
      { name: 'Reparos', groupId: 'debts', amountCents: 32600 },
      { name: 'Presentes', groupId: 'lifestyle', amountCents: 23900 },
      { name: 'Academia', groupId: 'lifestyle', amountCents: 14900 },
      { name: 'Restaurantes', groupId: 'lifestyle', amountCents: 14670 },
    ]);
  });

  it('empate de valor => nome asc (pt-BR, acentos)', () => {
    const r = rankReviewable([C('Zebra', 'debts', 100), C('Água', 'debts', 100), C('Bola', 'debts', 100)]);
    expect(r.map((x) => x.name)).toEqual(['Água', 'Bola', 'Zebra']);
  });

  it('limit 2, 0 e invalidos', () => {
    expect(rankReviewable(mock.categories, 2)).toHaveLength(2);
    expect(rankReviewable(mock.categories, 0)).toEqual([]);
    expect(rankReviewable(mock.categories, -3)).toHaveLength(5);
    expect(rankReviewable(mock.categories, Number.NaN)).toHaveLength(5);
    expect(rankReviewable(mock.categories, 1.5)).toHaveLength(5);
  });

  it('limit Infinity/-Infinity => mesmo resultado do default', () => {
    const expected = rankReviewable(mock.categories);
    expect(expected).toHaveLength(5);
    expect(rankReviewable(mock.categories, Number.POSITIVE_INFINITY)).toEqual(expected);
    expect(rankReviewable(mock.categories, Number.NEGATIVE_INFINITY)).toEqual(expected);
  });

  it('menos de 5 itens e lista vazia', () => {
    expect(rankReviewable([C('a', 'debts', 1), C('b', 'debts', 2)])).toHaveLength(2);
    expect(rankReviewable([])).toEqual([]);
  });

  it('ignora reviewable false e amount <= 0', () => {
    const r = rankReviewable([
      C('nao', 'essential', 999, false),
      C('zero', 'debts', 0),
      C('neg', 'debts', -5),
      C('ok', 'debts', 10),
    ]);
    expect(r.map((x) => x.name)).toEqual(['ok']);
  });

  it('nao muta a entrada', () => {
    const input = Object.freeze([C('b', 'debts', 1), C('a', 'debts', 2)]);
    const copy = input.map((c) => ({ ...c }));
    expect(() => rankReviewable(input)).not.toThrow();
    expect(input).toEqual(copy);
  });
});

describe('findPeakDay / daysWithExpenses', () => {
  it('pico unico no mock e dia 6', () => {
    expect(findPeakDay(mock.daily)).toBe(6);
  });

  it('empate => menor dia', () => {
    expect(findPeakDay([D(9, 50), D(3, 50), D(5, 10)])).toBe(3);
  });

  it('todos 0 ou vazio => null', () => {
    expect(findPeakDay([D(1, 0), D(2, 0)])).toBeNull();
    expect(findPeakDay([])).toBeNull();
  });

  it('13 dias com gasto no mock', () => {
    expect(daysWithExpenses(mock.daily)).toEqual([6, 9, 12, 14, 16, 18, 20, 21, 23, 25, 27, 29, 30]);
  });

  it('ordem crescente com entrada embaralhada, sem mutar', () => {
    const input = Object.freeze([D(9, 1), D(2, 1), D(5, 0), D(7, 1)]);
    expect(daysWithExpenses(input)).toEqual([2, 7, 9]);
    expect(input.map((d) => d.day)).toEqual([9, 2, 5, 7]);
  });

  it('todos 0 e vazio => []', () => {
    expect(daysWithExpenses([D(1, 0)])).toEqual([]);
    expect(daysWithExpenses([])).toEqual([]);
  });
});

describe('buildExpenseAnalysisView', () => {
  it('mock bate com o contrato', () => {
    const v = buildExpenseAnalysisView(mock);
    expect(v.expensesCents).toBe(528000);
    expect(v.depositsCents).toBe(998000);
    expect(v.resultCents).toBe(470000);
    expect(v.incomeUsedPercent).toBe(52.91);
    expect(v.fixedExpensesCents).toBe(301500);
    expect(v.fixedSharePercent).toBe(57.1);
    expect(v.groups.map((g) => g.percentBps)).toEqual([6612, 1413, 1123, 852]);
    expect(v.ranking.map((r) => r.name)).toEqual([
      'Empréstimo',
      'Reparos',
      'Presentes',
      'Academia',
      'Restaurantes',
    ]);
    expect(v.daily).toHaveLength(31);
    expect(v.peakDay).toBe(6);
    expect(v.daysWithExpenses).toHaveLength(13);
    expect(v.monthLabel).toBe('Dezembro de 2026');
  });

  it('categoria orfa entra em expensesCents mas nao nos grupos', () => {
    const v = buildExpenseAnalysisView({
      year: 2026,
      month: 1,
      monthLabel: 'Janeiro de 2026',
      depositsCents: 1000,
      fixedExpensesCents: 0,
      groups: [G('essential')],
      categories: [C('a', 'essential', 100), C('orfa', 'lifestyle', 50)],
      daily: [],
    });
    expect(v.expensesCents).toBe(150);
    expect(v.groups.map((g) => g.amountCents)).toEqual([100]);
    expect(v.groups[0].percentBps).toBe(10000);
  });

  it('dados vazios/zerados sem NaN', () => {
    const v = buildExpenseAnalysisView({
      year: 2026,
      month: 1,
      monthLabel: 'Janeiro de 2026',
      depositsCents: 0,
      fixedExpensesCents: 0,
      groups: [G('essential')],
      categories: [],
      daily: [],
    });
    expect(v.expensesCents).toBe(0);
    expect(v.resultCents).toBe(0);
    expect(v.incomeUsedPercent).toBeNull();
    expect(v.fixedSharePercent).toBeNull();
    expect(v.groups[0].percent).toBeNull();
    expect(v.ranking).toEqual([]);
    expect(v.peakDay).toBeNull();
    expect(v.daysWithExpenses).toEqual([]);
    expect(JSON.stringify(v)).not.toContain('NaN');
  });
});
