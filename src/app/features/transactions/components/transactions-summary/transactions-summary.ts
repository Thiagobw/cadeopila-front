import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { Icon } from '../../../../shared/components/atoms/icon/icon';
import { formatCurrencyBRL } from '../../../../shared/utils/format';
import type { TransactionsSummary } from '../../../../shared/models/transaction';

// Classes literais completas (nunca concatenadas) para o scanner do Tailwind.
const chevronBase = 'inline-flex';
const chevronExpanded = 'inline-flex rotate-180';

interface DetailRow {
  label: string;
  /** `null` = indisponivel (renderiza travessao acessivel). */
  value: string | null;
}

/**
 * Sumario recolhivel de transacoes (Figma 169:590, no 192:1880).
 *
 * Recebe o resultado de `summarizeTransactions` (valores absolutos, sem sinal) via `summary`.
 * Inicia RECOLHIDO: a barra mostra volume aprovado, contagem de aprovadas e de rejeitadas;
 * o clique no botao revela o painel com a explicacao e maior/menor valor aprovado e valor
 * rejeitado. O painel esta sempre no DOM (`hidden` enquanto recolhido), entao `aria-controls`
 * sempre aponta para um id existente.
 *
 * Regras de null: `largestApproved`/`smallestApproved` `null` exibem "—" (aria-hidden) com
 * texto sr-only "Indisponivel", nunca "NaN" nem "R$ 0,00". Volumes exibem R$ 0,00 e contagens 0.
 *
 * Nao expoe input `class`: o atributo `class` do consumidor ja e aplicado ao host uma unica vez.
 */
@Component({
  selector: 'app-transactions-summary',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transactions-summary.html',
  styleUrl: './transactions-summary.css',
  host: { class: 'block min-w-0', '[attr.title]': 'null' },
})
export class TransactionsSummaryView {
  private static nextId = 0;

  readonly summary = input.required<TransactionsSummary>();
  readonly expanded = signal(false);

  protected readonly panelId = `app-transactions-summary-panel-${TransactionsSummaryView.nextId++}`;
  protected readonly chevronClass = computed(() => (this.expanded() ? chevronExpanded : chevronBase));
  protected readonly approvedVolume = computed(() => formatCurrencyBRL(this.summary().approvedVolume));
  protected readonly approvedCount = computed(() => String(this.summary().approvedCount));
  protected readonly rejectedCount = computed(() => String(this.summary().rejectedCount));
  protected readonly rows = computed<readonly DetailRow[]>(() => {
    const s = this.summary();
    const money = (v: number | null) => (v === null ? null : formatCurrencyBRL(v));
    return [
      { label: 'Maior valor aprovado', value: money(s.largestApproved) },
      { label: 'Menor valor aprovado', value: money(s.smallestApproved) },
      { label: 'Valor rejeitado', value: formatCurrencyBRL(s.rejectedVolume) },
    ];
  });

  toggle(): void {
    this.expanded.update((v) => !v);
  }
}
