import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { cx } from '../../../utils/cx';

export type CardHeaderLevel = 2 | 3 | 4;

@Component({
  selector: 'app-card-header',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card-header.html',
  styleUrl: './card-header.css',
  host: { class: 'block', '[attr.title]': 'null' },
})
export class CardHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string | undefined>(undefined);
  readonly level = input<CardHeaderLevel>(2);
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly rootClass = computed(() =>
    cx('flex min-h-[31px] items-center justify-between gap-[12px]', this.userClass()),
  );
}
