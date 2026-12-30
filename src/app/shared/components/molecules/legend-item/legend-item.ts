import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { type ChartTone, chartToneBg } from '../../../utils/chart-tone';
import { cx } from '../../../utils/cx';

const sizes = {
  md: { marker: 'size-[8px]', gap: 'gap-[5px]' },
  sm: { marker: 'size-[7.4px]', gap: 'gap-[6.8px]' },
} as const;

export type LegendItemSize = keyof typeof sizes;

@Component({
  selector: 'app-legend-item',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './legend-item.html',
  styleUrl: './legend-item.css',
  host: { class: 'block' },
})
export class LegendItem {
  readonly label = input.required<string>();
  readonly value = input<string | undefined>(undefined);
  readonly tone = input<ChartTone>('secondary');
  readonly size = input<LegendItemSize>('md');
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly rootClass = computed(() =>
    cx('flex items-center', this.value() ? 'justify-between' : '', this.userClass()),
  );
  protected readonly groupClass = computed(() =>
    cx('flex min-w-0 items-center', sizes[this.size()].gap),
  );
  protected readonly markerClass = computed(() =>
    cx('shrink-0 rounded-full', sizes[this.size()].marker, chartToneBg[this.tone()]),
  );
}
