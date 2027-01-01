import type { ChartTone } from '../../shared/utils/chart-tone';

export type ExpenseGroupId = 'essential' | 'debts' | 'lifestyle' | 'financial-health';

export interface ExpenseGroup {
  readonly id: ExpenseGroupId;
  readonly name: string;
  readonly tone: ChartTone;
}

export interface ExpenseCategory {
  readonly name: string;
  readonly groupId: ExpenseGroupId;
  /** Valor em centavos inteiros. */
  readonly amountCents: number;
  /**
   * Marca categorias elegiveis para "Onde revisar gastos".
   * Vira da API (TODO(api)).
   */
  readonly reviewable: boolean;
}

export interface DailyExpense {
  /** Dia do mes (1..31). */
  readonly day: number;
  /** Valor em centavos inteiros. */
  readonly amountCents: number;
}

/**
 * Dados brutos da pagina Analise de despesas. Tudo em centavos inteiros.
 * `expensesCents` NAO e campo: e derivado (soma das categorias).
 */
export interface ExpenseAnalysisData {
  readonly year: number;
  readonly month: number;
  readonly monthLabel: string;
  readonly depositsCents: number;
  /**
   * Campo explicito. TODO(api): vira da flag `is_fixed` quando a API entrar.
   * NAO derivar de grupo.
   */
  readonly fixedExpensesCents: number;
  readonly groups: readonly ExpenseGroup[];
  readonly categories: readonly ExpenseCategory[];
  readonly daily: readonly DailyExpense[];
}

export interface GroupShare {
  readonly id: ExpenseGroupId;
  readonly name: string;
  readonly tone: ChartTone;
  readonly amountCents: number;
  /** Percentual em basis points inteiros (10000 = 100%); null se total <= 0. */
  readonly percentBps: number | null;
  /** `percentBps / 100`; null se total <= 0. */
  readonly percent: number | null;
}

export interface RankedCategory {
  readonly name: string;
  readonly groupId: ExpenseGroupId;
  readonly amountCents: number;
}

/** View-model agregado, puro (derivado de `ExpenseAnalysisData`). */
export interface ExpenseAnalysisView {
  readonly expensesCents: number;
  readonly depositsCents: number;
  readonly resultCents: number;
  readonly incomeUsedPercent: number | null;
  readonly fixedExpensesCents: number;
  readonly fixedSharePercent: number | null;
  readonly groups: readonly GroupShare[];
  readonly ranking: readonly RankedCategory[];
  readonly daily: readonly DailyExpense[];
  readonly peakDay: number | null;
  readonly daysWithExpenses: readonly number[];
  readonly monthLabel: string;
}
