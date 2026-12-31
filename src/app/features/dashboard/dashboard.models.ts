import type { IconName } from '../../shared/components/atoms/icon/icon';

export type TransactionStatus = 'approved';

export interface Transaction {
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
