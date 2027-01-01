import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { type ChartTone, chartToneBg } from '../../../utils/chart-tone';
import { cx } from '../../../utils/cx';
import { formatPercent } from '../../../utils/format';

@Component({
  selector: 'app-share-row',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './share-row.html',
  styleUrl: './share-row.css',
  host: { class: 'block w-full min-w-0' },
})
export class ShareRow {
  readonly label = input.required<string>();
  // Ja formatado pelo consumidor (ex.: formatCurrencyBRL).
  readonly value = input.required<string>();
  readonly percent = input<number | null>(null);
  readonly tone = input<ChartTone>('secondary');

  // null, NaN e +-Infinity: formatPercent devolve EM_DASH e o preenchimento fica em 0.
  private readonly finitePercent = computed(() => {
    const p = this.percent();
    return p !== null && Number.isFinite(p) ? p : null;
  });
  protected readonly percentText = computed(() => formatPercent(this.finitePercent() ?? NaN, { fractionDigits: 2 }));
  protected readonly fillWidth = computed(() => Math.min(100, Math.max(0, this.finitePercent() ?? 0)));
  protected readonly markerClass = computed(() => cx('size-[8px] shrink-0 rounded-full', chartToneBg[this.tone()]));
  protected readonly fillClass = computed(() => cx('h-full rounded-[3px]', chartToneBg[this.tone()]));
}
