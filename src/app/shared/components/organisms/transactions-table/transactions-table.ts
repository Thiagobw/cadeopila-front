import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { Badge, type BadgeVariant } from '../../atoms/badge/badge';
import { Icon, type IconName } from '../../atoms/icon/icon';
import { cx } from '../../../utils/cx';
import { formatCurrencyBRL, formatDateBR } from '../../../utils/format';
import type { Transaction, TransactionStatus } from '../../../models/transaction';

// Status do dominio desacoplado da variante visual do badge.
const statusVariant = {
  approved: 'approved',
  rejected: 'rejected',
} as const satisfies Record<TransactionStatus, BadgeVariant>;

// Figma 157:78 / 169:590: icone da categoria 14.14px; overrides: arrow-in 12.91 (Visao geral),
// home 14, box ("Categoria Outros") 15.
const DEFAULT_ICON_SIZE = 14.14;
const ICON_SIZE_OVERRIDES: Partial<Record<IconName, number>> = {
  'arrow-in': 12.91,
  home: 14,
  box: 15,
};

// Classes literais (nunca concatenadas) para o scanner do Tailwind.
const rowBase = 'h-[44px]';
const rowWithDivider = 'border-b border-neutral-trilho';
// Divisoria apos a ultima linha usa o token "borda" (Figma 169:590), mais forte que o "trilho".
const rowLastDivider = 'border-b border-border';
const headerCell =
  'h-[31px] p-0 text-[10px] leading-[14px] font-semibold tracking-[0.8px] text-text-muted';
const bodyCell = 'h-[44px] p-0 align-middle text-[13px] leading-[18px]';

interface Row {
  id: string;
  description: string;
  category: string;
  date: string;
  amount: string;
  amountClass: string;
  icon: IconName;
  iconSize: number;
  variant: BadgeVariant;
  rowClass: string;
}

// Tom derivado do texto exibido: garante concordancia com o arredondamento de formatCurrencyBRL
// (valores que arredondam para "0,00" saem sem sinal e, portanto, neutros).
function amountTone(formatted: string): string {
  if (formatted.startsWith('−')) return 'text-negative';
  if (formatted.startsWith('+')) return 'text-secondary';
  return 'text-text-main';
}

@Component({
  selector: 'app-transactions-table',
  imports: [Badge, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transactions-table.html',
  styleUrl: './transactions-table.css',
  host: { class: 'block min-w-0', '[attr.title]': 'null' },
})
export class TransactionsTable {
  readonly items = input.required<readonly Transaction[]>();
  readonly label = input.required<string>();
  readonly emptyMessage = input<string>('Nenhuma transação');
  readonly userClass = input<string>('', { alias: 'class' });
  readonly showLastRowBorder = input(false, { transform: booleanAttribute });

  protected readonly isEmpty = computed(() => this.items().length === 0);
  protected readonly wrapperClass = computed(() =>
    cx('overflow-x-auto max-w-full', this.userClass()),
  );

  protected readonly headerCell = headerCell;
  protected readonly bodyCell = bodyCell;

  protected readonly rows = computed<readonly Row[]>(() => {
    const items = this.items();
    const lastBorder = this.showLastRowBorder();
    const dividerFor = (isLast: boolean) =>
      isLast ? (lastBorder ? rowLastDivider : '') : rowWithDivider;
    return items.map((item, i) => {
      const amount = formatCurrencyBRL(item.amount, { signed: true });
      return {
        id: item.id,
        description: item.description,
        category: item.category,
        date: formatDateBR(item.date),
        amount,
        amountClass: cx(bodyCell, 'text-right font-semibold tabular-nums whitespace-nowrap', amountTone(amount)),
        icon: item.icon,
        iconSize: ICON_SIZE_OVERRIDES[item.icon] ?? DEFAULT_ICON_SIZE,
        variant: statusVariant[item.status],
        rowClass: cx(rowBase, dividerFor(i === items.length - 1)),
      };
    });
  });
}
