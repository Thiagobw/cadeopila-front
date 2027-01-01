import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { DEFAULT_PAGE_SIZE } from '../../../utils/paginate';
import { Icon } from '../../atoms/icon/icon';

const EN_DASH = '\u2013';

/**
 * Barra de paginação do extrato de Transações (Figma 169:590, nó 169:1192).
 *
 * Componente CONTROLADO: o consumidor guarda `currentPage`, atualiza o valor
 * ao receber `pageChange` e é responsável por resetar para 1 quando os filtros
 * mudarem. O componente nunca altera a página sozinho.
 *
 * Contrato de entradas (sanitizadas, nunca geram NaN/Infinity/"Página 0"):
 * - `totalItems`: finito e > 0 vira `Math.floor`; caso contrário 0.
 * - `pageSize`: finito e > 0 vira `Math.max(1, Math.floor)`; caso contrário 10.
 * - `currentPage` (1-based): finito vira clamp(floor, 1, totalPages); senão 1.
 *
 * Texto de intervalo: sempre `início–fim de total` (EN DASH U+2013), inclusive
 * com 1 item ("1–1 de 1"). Somente total 0 usa "0 de 0". O rótulo é sempre
 * "Página N" (total 0 => "Página 1").
 *
 * `pageChange` emite a página DESTINO e nunca emite nos limites.
 *
 * Estilo do consumidor: NÃO existe input `class`. O atributo `class` colocado em
 * `<app-pagination>` já se aplica ao host uma única vez; um input aliasado
 * `class` duplicaria margem/padding.
 */
@Component({
  selector: 'app-pagination',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
  host: { class: 'block' },
})
export class Pagination {
  readonly totalItems = input.required<number>();
  readonly pageSize = input<number>(DEFAULT_PAGE_SIZE);
  /** Página atual, base 1. */
  readonly currentPage = input<number>(1);
  readonly ariaLabel = input<string>('Paginação');
  /** Emite a página de destino (anterior = atual - 1, próxima = atual + 1). */
  readonly pageChange = output<number>();

  protected readonly total = computed(() => {
    const value = this.totalItems();
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  });

  protected readonly size = computed(() => {
    const value = this.pageSize();
    return Number.isFinite(value) && value > 0
      ? Math.max(1, Math.floor(value))
      : DEFAULT_PAGE_SIZE;
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));

  protected readonly page = computed(() => {
    const value = this.currentPage();
    if (!Number.isFinite(value)) return 1;
    return Math.min(Math.max(Math.floor(value), 1), this.totalPages());
  });

  protected readonly rangeText = computed(() => {
    const total = this.total();
    if (total === 0) return '0 de 0';
    const start = (this.page() - 1) * this.size() + 1;
    const end = Math.min(this.page() * this.size(), total);
    return `${start}${EN_DASH}${end} de ${total}`;
  });

  protected readonly pageText = computed(() => `Página ${this.page()}`);
  protected readonly canPrev = computed(() => this.page() > 1);
  protected readonly canNext = computed(() => this.page() < this.totalPages());

  protected goPrev(): void {
    if (this.canPrev()) this.pageChange.emit(this.page() - 1);
  }

  protected goNext(): void {
    if (this.canNext()) this.pageChange.emit(this.page() + 1);
  }
}
