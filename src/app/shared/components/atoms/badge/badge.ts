import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cx } from '../../../utils/cx';

const statusBadgeShape =
  'gap-[7px] rounded-[24px] px-[9px] py-[5px] text-[11px] leading-[15px]';

const badgeVariants = {
  'in-progress': {
    label: 'Em andamento',
    body: `${statusBadgeShape} bg-surface-dark text-text-on-dark`,
    dot: 'bg-primary',
  },
  draft: {
    label: 'Rascunho',
    body: `${statusBadgeShape} bg-neutral-trilho text-text-main`,
    dot: 'bg-secondary',
  },
  approved: {
    label: 'Aprovada',
    body:
      'bg-surface-tint text-text-main font-medium rounded-full gap-[5px] px-[7px] py-[3px] ' +
      'text-[12px] leading-[16px]',
    dot: 'bg-secondary size-[4px]',
  },
  rejected: {
    label: 'Rejeitada',
    body:
      'bg-accent-soft text-text-main font-medium rounded-full gap-[5px] px-[7px] py-[3px] ' +
      'text-[12px] leading-[16px]',
    dot: 'bg-accent size-[4px]',
  },
  priority: {
    label: 'Prioridade',
    body: `${statusBadgeShape} bg-primary text-text-on-primary`,
    dot: 'bg-surface-dark',
  },
  environment: {
    label: 'Ambiente',
    body:
      'rounded-[20px] px-[10px] py-[6px] font-[family-name:Inter,system-ui,sans-serif] ' +
      'text-[10px] leading-[14px] tracking-[1.4px] uppercase bg-background text-secondary',
    dot: null,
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
      'inline-flex items-center font-semibold',
      this.currentVariant().body,
      this.userClass(),
    ),
  );

  protected readonly dotClass = computed(() => {
    const dot = this.currentVariant().dot;
    return dot ? cx('size-[6px] shrink-0 rounded-full', dot) : null;
  });
}