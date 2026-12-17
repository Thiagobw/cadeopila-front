import {
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { cx } from '../../../utils/cx';

const badgeVariants = {
  'in-progress': {
    label: 'Em andamento',
    body: 'bg-surface-dark text-text-on-dark',
    dot: 'bg-primary',
  },
  draft: {
    label: 'Rascunho',
    body: 'bg-neutral-trilho text-text-main',
    dot: 'bg-secondary',
  },
  priority: {
    label: 'Prioridade',
    body: 'bg-primary text-text-on-primary',
    dot: 'bg-surface-dark',
  },
} as const;

export type BadgeVariant = keyof typeof badgeVariants;

@Component({
  selector: 'app-badge',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './badge.html',
  styleUrl: './badge.css',
  host: {
    class: 'contents',
    '[attr.id]': 'null',
  },
})

export class Badge {
  readonly variant = input.required<BadgeVariant>();
  readonly id = input<string | undefined>(undefined);
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly currentVariant = computed(
    () => badgeVariants[this.variant()],
  );

  protected readonly computedClass = computed(() =>
    cx(
      'inline-flex items-center gap-[7px] rounded-[24px]',
      'px-[9px] py-[5px] text-[11px] leading-[15px] font-semibold',
      this.currentVariant().body,
      this.userClass(),
    ),
  );

  protected readonly dotClass = computed(() =>
    cx('size-[6px] shrink-0 rounded-full', this.currentVariant().dot),
  );
}
