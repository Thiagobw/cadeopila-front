import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { cx } from '../../../utils/cx';
import { Icon } from '../../atoms/icon/icon';

export type TrendDirection = 'up' | 'down';
export type TrendTone = 'positive' | 'negative';

const toneClass: Record<TrendTone, string> = {
  positive: 'text-secondary',
  negative: 'text-negative',
};

const directionText: Record<TrendDirection, string> = {
  up: 'Aumento de ',
  down: 'Redução de ',
};

@Component({
  selector: 'app-trend-delta',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trend-delta.html',
  styleUrl: './trend-delta.css',
  host: { class: 'contents' },
})
export class TrendDelta {
  readonly value = input.required<string>();
  readonly direction = input.required<TrendDirection>();
  readonly tone = input<TrendTone>('positive');
  readonly label = input<string | undefined>(undefined);
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly rootClass = computed(() =>
    cx('inline-flex items-center gap-[5px]', this.userClass()),
  );
  protected readonly toneClass = computed(() => toneClass[this.tone()]);
  protected readonly valueClass = computed(() =>
    cx('text-[12px] leading-[16px] font-semibold tabular-nums', this.toneClass()),
  );
  protected readonly icon = computed(() =>
    this.direction() === 'up' ? ('trend-up' as const) : ('trend-down' as const),
  );
  protected readonly srText = computed(() => directionText[this.direction()]);
}
