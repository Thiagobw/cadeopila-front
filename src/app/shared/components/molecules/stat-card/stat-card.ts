import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { cx } from '../../../utils/cx';
import { Icon, type IconName } from '../../atoms/icon/icon';

export type StatCardVariant = 'dark' | 'light';
export type StatCardIconTone = 'plain' | 'tint' | 'accent-soft';
export type StatCardHeadingLevel = 2 | 3 | 4;

const variantClass: Record<StatCardVariant, string> = {
  dark: 'bg-surface-dark text-neutral-branco',
  light: 'bg-surface border border-border text-text-main',
};

const chipClass: Record<Exclude<StatCardIconTone, 'plain'>, string> = {
  tint: 'bg-surface-tint',
  'accent-soft': 'bg-accent-soft',
};

@Component({
  selector: 'app-stat-card',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.css',
  host: { class: 'block', '[attr.title]': 'null' },
})
export class StatCard {
  private static nextId = 0;

  readonly title = input.required<string>();
  readonly value = input.required<string>();
  readonly variant = input<StatCardVariant>('light');
  readonly icon = input<IconName | undefined>(undefined);
  readonly iconTone = input<StatCardIconTone>('plain');
  readonly iconClass = input<string>('');
  readonly headingLevel = input<StatCardHeadingLevel>(3);
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly titleId = `app-stat-card-title-${StatCard.nextId++}`;
  protected readonly rootClass = computed(() =>
    cx(
      'relative min-h-[127px] overflow-hidden rounded-[14px] pt-[18px] px-[20px] pb-[21px]',
      variantClass[this.variant()],
      this.userClass(),
    ),
  );
  protected readonly chip = computed(() => {
    const tone = this.iconTone();
    return tone === 'plain' ? null : cx(
      'inline-flex size-[22.75px] shrink-0 items-center justify-center rounded-full',
      chipClass[tone],
    );
  });
  protected readonly iconSize = computed(() => (this.iconTone() === 'plain' ? 15 : 13));
  protected readonly iconCls = computed(() => cx(this.iconClass()));
}
