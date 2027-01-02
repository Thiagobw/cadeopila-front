import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { Modal } from '../../../../shared/components/organisms/modal/modal';
import {
  StatementList,
  type StatementRow,
} from '../../../../shared/components/molecules/statement-list/statement-list';
import { formatCurrencyBRL } from '../../../../shared/utils/format';
import type { AccountLimits } from '../../dashboard.models';

/**
 * Modal somente leitura "Saldo e limites" (Figma 224:2358). Valores em reais.
 * Sempre aberto enquanto montado: quem o usa controla a montagem e reage a `dismissed`.
 */
@Component({
  selector: 'app-balance-limits-modal',
  imports: [Modal, StatementList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './balance-limits-modal.html',
  styleUrl: './balance-limits-modal.css',
  host: { class: 'block min-w-0' },
})
export class BalanceLimitsModal {
  readonly balance = input.required<number>();
  readonly limits = input.required<AccountLimits>();
  /** Emitido quando o usuario dispensa o modal (X, Escape ou backdrop). */
  readonly dismissed = output<void>();

  protected readonly rows = computed<readonly StatementRow[]>(() => {
    const { perOutgoing, daily, usedToday } = this.limits();
    // Arredonda a centavos para evitar ruido de ponto flutuante (ex.: 8000 - 248.9).
    const availableToday = Math.round((daily - usedToday) * 100) / 100;
    return [
      { label: 'Saldo disponível', value: formatCurrencyBRL(this.balance()) },
      { label: 'Limite por saída', value: formatCurrencyBRL(perOutgoing) },
      { label: 'Limite diário', value: formatCurrencyBRL(daily) },
      { label: 'Disponível hoje para saídas', value: formatCurrencyBRL(availableToday) },
    ];
  });
}
