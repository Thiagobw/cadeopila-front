import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TransactionsTable } from '../../../../shared/components/organisms/transactions-table/transactions-table';
import type { Transaction } from '../../dashboard.models';

// Wrapper fino: a tabela vive em shared/components/organisms/transactions-table.
@Component({
  selector: 'app-recent-transactions',
  imports: [TransactionsTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './recent-transactions.html',
  styleUrl: './recent-transactions.css',
  host: { class: 'block min-w-0', '[attr.title]': 'null' },
})
export class RecentTransactions {
  readonly items = input.required<readonly Transaction[]>();
  readonly label = input.required<string>();
  readonly emptyMessage = input<string>('Nenhuma transação recente');
  readonly userClass = input<string>('', { alias: 'class' });
}
