import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { Button } from '../../shared/components/atoms/button/button';
import { Icon } from '../../shared/components/atoms/icon/icon';
import { Select } from '../../shared/components/atoms/select/select';
import { Pagination } from '../../shared/components/molecules/pagination/pagination';
import { Header } from '../../shared/components/organisms/header/header';
import { TransactionsTable } from '../../shared/components/organisms/transactions-table/transactions-table';
import { TRANSACTIONS_MOCK } from '../../shared/mocks/transactions.mock';
import type { TransactionFilters } from '../../shared/models/transaction';
import { focusRing } from '../../shared/utils/control-styles';
import { filterTransactions, summarizeTransactions } from '../../shared/utils/transaction-query';
import { TransactionsFiltersView } from './components/transactions-filters/transactions-filters';
import { TransactionsSummaryView } from './components/transactions-summary/transactions-summary';
import { DEFAULT_PAGE_SIZE, paginate } from '../../shared/utils/paginate';

// Classes literais completas (nunca concatenadas) para o scanner do Tailwind.
const eyeButtonClass =
  'inline-flex h-[30px] w-[22px] cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-secondary ' +
  focusRing;
const exportButtonClass =
  'inline-flex cursor-pointer items-center gap-[8px] border-0 bg-transparent p-0 text-[13px] leading-[18px] font-semibold text-secondary ' +
  focusRing;

@Component({
  selector: 'app-transactions',
  imports: [
    Button,
    Header,
    Icon,
    Pagination,
    Select,
    TransactionsFiltersView,
    TransactionsSummaryView,
    TransactionsTable,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transactions.html',
  styleUrl: './transactions.css',
  host: { class: 'block' },
})
export class Transactions {
  protected readonly pageSize = DEFAULT_PAGE_SIZE;
  protected readonly eyeButtonClass = eyeButtonClass;
  protected readonly exportButtonClass = exportButtonClass;

  // TODO(api): trocar o mock por dados reais quando houver backend.
  private readonly all = TRANSACTIONS_MOCK;

  protected readonly filters = signal<TransactionFilters>({});
  protected readonly page = signal(1);

  protected readonly filtered = computed(() => filterTransactions(this.all, this.filters()));
  protected readonly summary = computed(() => summarizeTransactions(this.filtered()));
  protected readonly paginated = computed(() => paginate(this.filtered(), this.page(), this.pageSize));

  onFiltersChange(filters: TransactionFilters): void {
    this.filters.set(filters);
    this.page.set(1);
  }

  onPageChange(page: number): void {
    this.page.set(page);
  }

  onNewTransaction(): void {
    // TODO(api): ainda sem destino/rota
  }

  onToggleValues(): void {
    // TODO(api): ocultar/exibir valores
  }

  onExport(): void {
    // TODO(api): exportar o periodo
  }
}
