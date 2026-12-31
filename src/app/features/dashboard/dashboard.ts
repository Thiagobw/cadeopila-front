import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Button } from '../../shared/components/atoms/button/button';
import { Icon } from '../../shared/components/atoms/icon/icon';
import { Select } from '../../shared/components/atoms/select/select';
import { CardHeader } from '../../shared/components/molecules/card-header/card-header';
import { Sparkline } from '../../shared/components/molecules/sparkline/sparkline';
import { StatCard } from '../../shared/components/molecules/stat-card/stat-card';
import { TrendDelta } from '../../shared/components/molecules/trend-delta/trend-delta';
import { DonutChart } from '../../shared/components/organisms/donut-chart/donut-chart';
import { GroupedBarChart } from '../../shared/components/organisms/grouped-bar-chart/grouped-bar-chart';
import { Header } from '../../shared/components/organisms/header/header';
import { formatCurrencyBRL, formatPercent } from '../../shared/utils/format';
import { RecentTransactions } from './components/recent-transactions/recent-transactions';
import { DASHBOARD_OVERVIEW_MOCK } from './dashboard.mock';

@Component({
  selector: 'app-dashboard',
  imports: [
    Button,
    CardHeader,
    DonutChart,
    GroupedBarChart,
    Header,
    Icon,
    RecentTransactions,
    Select,
    Sparkline,
    StatCard,
    TrendDelta,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  host: { class: 'block' },
})
export class Dashboard {
  // TODO(api): trocar o mock por dados reais quando houver backend.
  protected readonly overview = DASHBOARD_OVERVIEW_MOCK;

  protected readonly currency = formatCurrencyBRL;
  protected readonly percent = (value: number) => formatPercent(value, { fractionDigits: 1 });

  protected readonly expensesTotal = this.overview.expenses.reduce((sum, item) => sum + item.value, 0);

  onNewTransaction(): void {
    // TODO(api): ainda sem destino/rota
  }

  onViewLimits(): void {
    // TODO(api): ainda sem destino/rota
  }

  onViewAllTransactions(): void {
    // TODO(api): ainda sem destino/rota
  }
}
