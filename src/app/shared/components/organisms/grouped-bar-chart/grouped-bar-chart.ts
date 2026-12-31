import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { LegendItem } from '../../molecules/legend-item/legend-item';
import { niceTicks } from '../../../utils/chart-scale';
import { type ChartTone, chartToneBg } from '../../../utils/chart-tone';
import { cx } from '../../../utils/cx';
import { formatCompactNumber } from '../../../utils/format';

export interface GroupedBarSeries {
  label: string;
  tone: ChartTone;
  values: readonly number[];
}

const Y_AXIS_WIDTH = 34;
const CATEGORY_MIN_WIDTH = 48;

// Classes literais (nunca concatenadas) para o scanner do Tailwind.
const GRID_SOLID = 'bg-border';
const GRID_DASHED =
  'bg-[repeating-linear-gradient(to_right,var(--color-border)_0_1.2px,transparent_1.2px_3.07px)]';

function round(value: number): number {
  return Number.isFinite(value) ? Math.round(value * 10000) / 10000 : 0;
}

function clampPct(value: number): number {
  return round(Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0)));
}

function finiteOrZero(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

@Component({
  selector: 'app-grouped-bar-chart',
  imports: [LegendItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './grouped-bar-chart.html',
  styleUrl: './grouped-bar-chart.css',
  host: { class: 'block', '[attr.title]': 'null' },
})
export class GroupedBarChart {
  readonly categories = input.required<readonly string[]>();
  readonly series = input.required<readonly GroupedBarSeries[]>();
  readonly label = input.required<string>();
  readonly formatTick = input<(value: number) => string>(formatCompactNumber);
  readonly formatValue = input<((value: number) => string) | undefined>(undefined);
  readonly emptyMessage = input<string>('Sem dados para exibir');
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly rootClass = computed(() => cx('block', this.userClass()));
  protected readonly isEmpty = computed(
    () => this.categories().length === 0 || this.series().length === 0,
  );
  protected readonly minInlineSize = computed(
    () => Y_AXIS_WIDTH + this.categories().length * CATEGORY_MIN_WIDTH,
  );

  // values[i] alinhado a categories[i]; ausente/nao finito -> 0; excedente ignorado.
  private readonly aligned = computed(() => {
    const count = this.categories().length;
    return this.series().map((s) =>
      Array.from({ length: count }, (_, i) => finiteOrZero(s.values[i])),
    );
  });

  private readonly scale = computed(() => {
    let min = 0;
    let max = 0;
    for (const row of this.aligned()) {
      for (const v of row) {
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    return niceTicks(min, max);
  });

  private readonly range = computed(() => {
    const { domainMin, domainMax } = this.scale();
    return domainMax - domainMin;
  });

  private pct(value: number): number {
    const range = this.range();
    if (!(range > 0)) return 0;
    return clampPct(((value - this.scale().domainMin) / range) * 100);
  }

  protected readonly ticks = computed(() => {
    const format = this.formatTick();
    return this.scale().ticks.map((value) => ({
      value,
      label: format(value),
      bottom: this.pct(value),
      lineClass: cx(
        'absolute inset-x-0 h-[1px] translate-y-1/2 opacity-75',
        value === 0 ? GRID_SOLID : GRID_DASHED,
      ),
    }));
  });

  protected readonly slots = computed(() => {
    const series = this.series();
    const aligned = this.aligned();
    const zero = this.pct(0);
    const range = this.range();
    return this.categories().map((category, i) => ({
      category,
      bars: series.map((s, j) => {
        const value = aligned[j][i];
        const height = range > 0 ? clampPct((Math.abs(value) / range) * 100) : 0;
        const negative = value < 0;
        return {
          height,
          bottom: negative ? clampPct(zero - height) : zero,
          class: cx(
            'absolute inset-x-0',
            chartToneBg[s.tone],
            negative ? 'rounded-b-[3.69px]' : 'rounded-t-[3.69px]',
          ),
        };
      }),
    }));
  });

  protected readonly tableRows = computed(() => {
    const format = this.formatValue() ?? this.formatTick();
    return this.series().map((s, j) => ({
      label: s.label,
      cells: this.aligned()[j].map((v) => format(v)),
    }));
  });
}
