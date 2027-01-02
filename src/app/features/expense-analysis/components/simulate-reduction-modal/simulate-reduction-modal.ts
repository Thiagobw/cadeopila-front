import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

import { Label } from '../../../../shared/components/atoms/label/label';
import { Select } from '../../../../shared/components/atoms/select/select';
import { NoteCallout } from '../../../../shared/components/molecules/note-callout/note-callout';
import {
  StatementList,
  type StatementRow,
} from '../../../../shared/components/molecules/statement-list/statement-list';
import { Modal } from '../../../../shared/components/organisms/modal/modal';
import { formatCurrencyBRL } from '../../../../shared/utils/format';
import type { RankedCategory } from '../../expense-analysis.models';
import { ReductionSlider } from '../reduction-slider/reduction-slider';

const ALL = 'all';

/**
 * Modal "Simular redução de gastos" (Figma 224:2313). Valores em centavos inteiros.
 * Sempre aberto enquanto montado: quem o usa controla a montagem e reage a `dismissed`.
 * Simulacao hipotetica e somente de exibicao: nada e persistido nem alterado na pagina.
 * A base e a soma de `items` ("Todos os itens da lista") ou o valor do item escolhido.
 */
@Component({
  selector: 'app-simulate-reduction-modal',
  imports: [Label, Modal, NoteCallout, ReductionSlider, Select, StatementList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './simulate-reduction-modal.html',
  styleUrl: './simulate-reduction-modal.css',
  host: { class: 'block min-w-0' },
})
export class SimulateReductionModal {
  private static nextId = 0;

  readonly currentResultCents = input.required<number>();
  readonly items = input.required<readonly RankedCategory[]>();
  /** Emitido quando o usuario dispensa o modal (X, Escape ou backdrop). */
  readonly dismissed = output<void>();

  protected readonly selectId = `simulate-reduction-select-${SimulateReductionModal.nextId++}`;
  protected readonly all = ALL;
  protected readonly selected = signal(ALL);
  protected readonly percent = signal(10);

  protected readonly baseCents = computed(() => {
    const items = this.items();
    const selected = this.selected();
    if (selected === ALL) return items.reduce((sum, item) => sum + item.amountCents, 0);
    return items.find((item) => item.name === selected)?.amountCents ?? 0;
  });
  protected readonly savingsCents = computed(() => Math.round((this.baseCents() * this.percent()) / 100));
  protected readonly simulatedResultCents = computed(() => this.currentResultCents() + this.savingsCents());

  protected readonly rows = computed<readonly StatementRow[]>(() => [
    { label: 'Resultado atual', value: this.brl(this.currentResultCents()) },
    { label: 'Economia simulada', value: this.brl(this.savingsCents()) },
    { label: 'Resultado simulado', value: this.brl(this.simulatedResultCents()) },
  ]);

  protected onSelect(value: string | null | undefined): void {
    this.selected.set(value || ALL);
  }

  private brl(cents: number): string {
    return formatCurrencyBRL(cents / 100);
  }
}
