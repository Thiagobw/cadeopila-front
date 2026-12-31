import type { IconName } from '../../shared/components/atoms/icon/icon';

export type TransactionStatus = 'approved';

export interface Transaction {
  /**
   * Deve ser UNICO na lista: e a chave do `track` do `@for` na tabela de transacoes.
   * Ids duplicados geram NG0955 e reaproveitamento degradado dos nos do DOM.
   */
  readonly id: string;
  readonly description: string;
  readonly category: string;
  /** ISO 'YYYY-MM-DD'. */
  readonly date: string;
  /** Com sinal: negativo = saida, positivo = deposito, 0 = neutro. */
  readonly amount: number;
  readonly status: TransactionStatus;
  /** Icone da categoria, definido por quem produz os dados. */
  readonly icon: IconName;
}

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

export interface DashboardOverview {
  readonly monthOptions: readonly SelectOption[];
  readonly periodOptions: readonly SelectOption[];
  readonly summary: OverviewSummary;
  readonly cashFlow: CashFlow;
  readonly expenses: readonly ExpenseBreakdownItem[];
  readonly transactions: readonly Transaction[];
}
