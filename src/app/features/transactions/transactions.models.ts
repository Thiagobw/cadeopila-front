import type { TransactionStatus } from '../../shared/models/transaction';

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

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly totalItems: number;
  readonly totalPages: number;
  readonly currentPage: number;
  readonly pageSize: number;
}
