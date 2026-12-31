import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { LegendItem } from '../../molecules/legend-item/legend-item';
import type { ChartTone } from '../../../utils/chart-tone';
import { cx } from '../../../utils/cx';
import { formatPercent } from '../../../utils/format';

export interface DonutChartItem {
  label: string;
  value: number;
  tone: ChartTone;
}

interface DonutRow {
  label: string;
  tone: ChartTone;
  value: number;
  percent: number;
  length: number;
  offset: number;
  strokeClass: string;
}

// Geometria (Figma 157:78): diametro externo 156.8, anel 21.95, linha central r=67.43.
export const DONUT_SIZE = 156.82;
export const DONUT_CENTER = 78.41;
export const DONUT_RADIUS = 67.43;
export const DONUT_STROKE = 21.95;

// Os arcos usam pathLength="100": todo comprimento/offset/gap esta em % do contorno.
const FULL = 100;
const MIN_MAGNITUDE = 1e-300;

// Classes literais (nunca concatenadas) para o scanner do Tailwind.
const strokeTone: Readonly<Record<ChartTone, string>> = {
  primary: 'stroke-primary',
  secondary: 'stroke-secondary',
  accent: 'stroke-accent',
  dark: 'stroke-surface-dark',
};

// Faixas por numero de caracteres do total central (interior util ~112.9px; bloco max 96px).
// Tamanhos reais dependem de medicao no navegador (PR 7). Acima da ultima faixa permite quebra.
const CENTER_VALUE_STEPS: readonly { max: number; cls: string }[] = [
  { max: 11, cls: 'text-[16px] leading-[21px] whitespace-nowrap' },
  { max: 13, cls: 'text-[14px] leading-[18px] whitespace-nowrap' },
  { max: 16, cls: 'text-[12px] leading-[16px] whitespace-nowrap' },
];
const CENTER_VALUE_FALLBACK = 'text-[10px] leading-[14px] break-all';

function round(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const r = Math.round(value * 10000) / 10000;
  return r === 0 ? 0 : r; // normaliza -0
}

function clampPct(value: number): number {
  return round(Math.min(FULL, Math.max(0, value)));
}

function sanitize(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < MIN_MAGNITUDE) return 0;
  return value;
}

const defaultFormatValue = (value: number): string =>
  Number.isFinite(value)
    ? new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value)
    : '—';

const defaultFormatPercent = (percent: number): string =>
  formatPercent(percent, { fractionDigits: 1 });

@Component({
  selector: 'app-donut-chart',
  imports: [LegendItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './donut-chart.html',
  styleUrl: './donut-chart.css',
  host: { class: 'block', '[attr.title]': 'null' },
})
export class DonutChart {
  readonly items = input.required<readonly DonutChartItem[]>();
  readonly label = input.required<string>();
  readonly centerLabel = input<string | undefined>(undefined);
  readonly centerValue = input<string | undefined>(undefined);
  readonly formatValue = input<(value: number) => string>(defaultFormatValue);
  readonly formatPercentValue = input<(percent: number) => string>(defaultFormatPercent);
  /** Folga entre fatias em % do contorno (pathLength=100). Ignorada com 0/1 fatia visivel. */
  readonly gap = input<number>(0);
  readonly emptyMessage = input<string>('Sem dados para exibir');
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly size = DONUT_SIZE;
  protected readonly center = DONUT_CENTER;
  protected readonly radius = DONUT_RADIUS;
  protected readonly strokeWidth = DONUT_STROKE;
  protected readonly rotate = `rotate(-90 ${DONUT_CENTER} ${DONUT_CENTER})`;

  protected readonly rootClass = computed(() =>
    cx('flex flex-wrap items-center gap-x-[25.83px] gap-y-[16px] pl-[3.07px]', this.userClass()),
  );
  protected readonly isEmpty = computed(() => this.items().length === 0);

  // Valores saneados (invalido/negativo/minusculo -> 0).
  private readonly cleaned = computed(() => this.items().map((i) => sanitize(i.value)));

  // Escala pelo maior valor antes de somar: a soma nunca estoura para Infinity.
  private readonly shares = computed(() => {
    const values = this.cleaned();
    const max = values.reduce((m, v) => (v > m ? v : m), 0);
    if (max <= 0) return values.map(() => 0);
    const scaled = values.map((v) => v / max);
    const sum = scaled.reduce((a, b) => a + b, 0);
    return scaled.map((s) => s / sum);
  });

  protected readonly rows = computed<readonly DonutRow[]>(() => {
    const items = this.items();
    const values = this.cleaned();
    const shares = this.shares();
    const visible = shares.filter((s) => s > 0).length;
    const rawGap = this.gap();
    const gap = visible > 1 && Number.isFinite(rawGap) && rawGap > 0 ? rawGap : 0;
    let acc = 0;
    return items.map((item, i) => {
      const arc = shares[i] * FULL;
      const length = clampPct(shares[i] > 0 ? Math.max(0, arc - gap) : 0);
      const offset = round(-Math.min(FULL, acc));
      acc += arc;
      return {
        label: item.label,
        tone: item.tone,
        value: values[i],
        percent: clampPct(arc),
        length,
        offset,
        strokeClass: strokeTone[item.tone],
      };
    });
  });

  protected readonly slices = computed(() => this.rows().filter((r, i) => this.shares()[i] > 0));

  protected readonly total = computed(() => {
    const t = this.cleaned().reduce((a, b) => a + b, 0);
    return Number.isFinite(t) ? t : 0;
  });

  protected readonly resolvedCenterValue = computed<string | undefined>(() => {
    const explicit = this.centerValue();
    if (explicit) return explicit;
    const total = this.total();
    return total > 0 ? this.formatValue()(total) : undefined;
  });

  protected readonly hasCenter = computed(
    () => !!this.centerLabel() || !!this.resolvedCenterValue(),
  );

  protected readonly centerValueClass = computed(() => {
    const length = [...(this.resolvedCenterValue() ?? '')].length;
    const step = CENTER_VALUE_STEPS.find((s) => length <= s.max);
    return cx('font-semibold text-text-main tabular-nums', step?.cls ?? CENTER_VALUE_FALLBACK);
  });

  protected percentText(percent: number): string {
    return this.formatPercentValue()(percent);
  }
}
