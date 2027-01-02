import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import {
  StatementList,
  type StatementRow,
} from '../../../../shared/components/molecules/statement-list/statement-list';
import { NoteCallout } from '../../../../shared/components/molecules/note-callout/note-callout';
import { Modal } from '../../../../shared/components/organisms/modal/modal';
import { formatCurrencyBRL } from '../../../../shared/utils/format';

/**
 * Modal somente leitura "Resultado do mês" (Figma 224:2281). Valores em centavos.
 * Sempre aberto enquanto montado: quem o usa controla a montagem e reage a `dismissed`.
 * O resultado e exibido como recebido; o modal nao o recalcula.
 */
@Component({
  selector: 'app-month-result-modal',
  imports: [Modal, NoteCallout, StatementList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './month-result-modal.html',
  styleUrl: './month-result-modal.css',
  host: { class: 'block min-w-0' },
})
export class MonthResultModal {
  readonly depositsCents = input.required<number>();
  readonly expensesCents = input.required<number>();
  readonly resultCents = input.required<number>();
  /** Emitido quando o usuario dispensa o modal (X, Escape ou backdrop). */
  readonly dismissed = output<void>();

  protected readonly rows = computed<readonly StatementRow[]>(() => [
    { label: 'Depósitos', value: formatCurrencyBRL(this.depositsCents() / 100) },
    { label: 'Saídas', value: formatCurrencyBRL(this.expensesCents() / 100) },
    { label: 'Resultado', value: formatCurrencyBRL(this.resultCents() / 100) },
  ]);
}
