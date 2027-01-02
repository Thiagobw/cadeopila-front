import type { DashboardOverview } from './dashboard.models';

/**
 * Dados estaticos da "Visao geral" (Figma 157:78). Ainda sem API: o Figma traz
 * apenas um mes e um periodo, entao nao ha segundo dataset.
 * Os sparklines sao aproximacoes (7 pontos normalizados) da silhueta do Figma.
 */
export const DASHBOARD_OVERVIEW_MOCK: DashboardOverview = {
  monthOptions: [{ value: '2026-12', label: 'Dezembro de 2026' }],
  periodOptions: [{ value: '6m', label: 'Últimos 6 meses' }],
  summary: {
    balance: { amount: 12450.9 },
    deposits: {
      amount: 9980,
      deltaPercent: 12.1,
      deltaDirection: 'up',
      sparkline: [0, 56, 27, 39, 100, 52, 80],
    },
    expenses: {
      amount: 5280,
      deltaPercent: 8.7,
      deltaDirection: 'down',
      sparkline: [23, 66, 18, 50, 100, 72, 55],
    },
  },
  cashFlow: {
    categories: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    series: [
      { label: 'Depósitos', tone: 'secondary', values: [6919, 9206, 7756, 10601, 8927, 9977] },
      { label: 'Saídas', tone: 'primary', values: [4296, 5636, 3571, 6751, 5747, 5278] },
    ],
  },
  expenses: [
    { label: 'Essencial', value: 3492, tone: 'dark' },
    { label: 'Dívidas e imprevistos', value: 746, tone: 'accent' },
    { label: 'Estilo de vida', value: 592, tone: 'secondary' },
    { label: 'Saúde financeira', value: 450, tone: 'primary' },
  ],
  transactions: [
    { id: 'tx-1', description: 'Supermercado Central', category: 'Alimentação', date: '2026-12-30', amount: -248.9, status: 'approved', icon: 'cart' },
    { id: 'tx-2', description: 'Serviço de design', category: 'Depósito', date: '2026-12-30', amount: 1200, status: 'approved', icon: 'arrow-in' },
    { id: 'tx-3', description: 'Uber', category: 'Transporte', date: '2026-12-29', amount: -32.4, status: 'approved', icon: 'car' },
    { id: 'tx-4', description: 'Restaurante Sabor', category: 'Lazer', date: '2026-12-29', amount: -146.7, status: 'approved', icon: 'cinema' },
    { id: 'tx-5', description: 'Cinema', category: 'Lazer', date: '2026-12-28', amount: -58, status: 'approved', icon: 'cinema' },
  ],
  // TODO(api): limites reais da conta virao do backend.
  limits: { perOutgoing: 5000, daily: 8000, usedToday: 248.9 },
};
