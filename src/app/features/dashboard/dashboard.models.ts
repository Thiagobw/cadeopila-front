import type { Transaction } from '../../shared/models/transaction';

export type { Transaction, TransactionStatus } from '../../shared/models/transaction';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SummaryMetric {
  /** Valor monetario em reais (formatado na apresentacao). */
  readonly amount: number;
}

export interface SummaryTrendMetric extends SummaryMetric {
  /** Variacao percentual absoluta (sem sinal) vs. periodo anterior. */
  readonly deltaPercent: number;
  readonly deltaDirection: 'up' | 'down';
  /** Serie do sparkline (pontos normalizados 0..100, aproximacao do Figma). */
  readonly sparkline: readonly number[];
}

export interface OverviewSummary {
  readonly balance: SummaryMetric;
  readonly deposits: SummaryTrendMetric;
  readonly expenses: SummaryTrendMetric;
}

export interface CashFlowSeries {
  readonly label: string;
  readonly tone: 'primary' | 'secondary' | 'accent' | 'dark';
  readonly values: readonly number[];
}

export interface CashFlow {
  readonly categories: readonly string[];
  readonly series: readonly CashFlowSeries[];
}

export interface ExpenseBreakdownItem {
  readonly label: string;
  readonly value: number;
  readonly tone: 'primary' | 'secondary' | 'accent' | 'dark';
}

export interface AccountLimits {
  /** Limite por saida, em reais. */
  readonly perOutgoing: number;
  /** Limite diario de saidas, em reais. */
  readonly daily: number;
  /** Valor ja utilizado hoje em saidas, em reais. */
  readonly usedToday: number;
}

export interface DashboardOverview {
  readonly monthOptions: readonly SelectOption[];
  readonly periodOptions: readonly SelectOption[];
  readonly summary: OverviewSummary;
  readonly cashFlow: CashFlow;
  readonly expenses: readonly ExpenseBreakdownItem[];
  readonly transactions: readonly Transaction[];
  readonly limits: AccountLimits;
}
