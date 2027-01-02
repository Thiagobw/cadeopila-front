import { formatPercent } from '../../shared/utils/format';
import { DASHBOARD_OVERVIEW_MOCK as mock } from './dashboard.mock';

describe('DASHBOARD_OVERVIEW_MOCK', () => {
  it('tem uma unica opcao de mes e de periodo (Figma)', () => {
    expect(mock.monthOptions).toEqual([{ value: '2026-12', label: 'Dezembro de 2026' }]);
    expect(mock.periodOptions).toEqual([{ value: '6m', label: 'Últimos 6 meses' }]);
  });

  it('resumo com valores e variacoes exatos', () => {
    expect(mock.summary.balance.amount).toBe(12450.9);
    expect(mock.summary.deposits).toMatchObject({ amount: 9980, deltaPercent: 12.1, deltaDirection: 'up' });
    expect(mock.summary.expenses).toMatchObject({ amount: 5280, deltaPercent: 8.7, deltaDirection: 'down' });
    expect(mock.summary.deposits.sparkline).toEqual([0, 56, 27, 39, 100, 52, 80]);
    expect(mock.summary.expenses.sparkline).toEqual([23, 66, 18, 50, 100, 72, 55]);
  });

  it('fluxo de caixa: 6 categorias e series alinhadas', () => {
    expect(mock.cashFlow.categories).toEqual(['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']);
    const [dep, sai] = mock.cashFlow.series;
    expect(dep).toEqual({ label: 'Depósitos', tone: 'secondary', values: [6919, 9206, 7756, 10601, 8927, 9977] });
    expect(sai).toEqual({ label: 'Saídas', tone: 'primary', values: [4296, 5636, 3571, 6751, 5747, 5278] });
    for (const s of mock.cashFlow.series) expect(s.values).toHaveLength(6);
  });

  it('despesas somam 5280 e percentuais batem com o Figma', () => {
    const total = mock.expenses.reduce((acc, i) => acc + i.value, 0);
    expect(total).toBe(5280);
    const pct = mock.expenses.map((i) => formatPercent((i.value / total) * 100, { fractionDigits: 1 }));
    expect(pct).toEqual(['66,1%', '14,1%', '11,2%', '8,5%']);
    expect(mock.expenses.map((i) => i.tone)).toEqual(['dark', 'accent', 'secondary', 'primary']);
  });

  it('5 transacoes com ids unicos', () => {
    expect(mock.transactions).toHaveLength(5);
    expect(new Set(mock.transactions.map((t) => t.id)).size).toBe(5);
    expect(mock.transactions[0]).toEqual({
      id: 'tx-1', description: 'Supermercado Central', category: 'Alimentação',
      date: '2026-12-30', amount: -248.9, status: 'approved', icon: 'cart',
    });
  });

  it('limites da conta em reais', () => {
    expect(mock.limits).toEqual({ perOutgoing: 5000, daily: 8000, usedToday: 248.9 });
  });
});
