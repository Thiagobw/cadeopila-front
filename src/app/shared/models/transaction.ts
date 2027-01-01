import type { IconName } from '../components/atoms/icon/icon';

export type TransactionStatus = 'approved' | 'rejected';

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

export type TransactionTypeFilter = 'all' | 'deposit' | 'expense';

export type TransactionStatusFilter = 'all' | TransactionStatus;

/** `from`/`to`: ISO `YYYY-MM-DD` (inclusivos) ou vazio/ausente (= sem limite). */
export interface TransactionFilters {
  readonly type?: TransactionTypeFilter;
  readonly status?: TransactionStatusFilter;
  readonly from?: string | null;
  readonly to?: string | null;
}

/** Todos os valores em reais e SEM sinal (numeros absolutos). */
export interface TransactionsSummary {
  readonly approvedVolume: number;
  readonly approvedCount: number;
  readonly rejectedCount: number;
  readonly largestApproved: number | null;
  readonly smallestApproved: number | null;
  readonly rejectedVolume: number;
}
