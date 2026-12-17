import {
  booleanAttribute, ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { cx } from '../../../utils/cx';

@Component({
  selector: 'app-nav-item',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-item.html',
  styleUrl: './nav-item.css',
  host: {
    class: 'contents',
    '[attr.id]': 'null',
    '[attr.href]': 'null',
    '[attr.aria-label]': 'null',
  },
})

export class NavItem {
  readonly href = input.required<string>();
  readonly active = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly target = input<string | undefined>(undefined);
  readonly rel = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cx(
      'flex w-full min-w-0 items-center gap-[9px]',
      'rounded-[8px] px-[12px] py-[10px]',
      'font-[family-name:Inter,system-ui,sans-serif]',
      'text-[13px] leading-[18px] text-text-on-dark no-underline',
      'focus-visible:outline-2 focus-visible:-outline-offset-2',
      'focus-visible:outline-primary',
      this.active()
        ? 'bg-secondary font-semibold'
        : 'bg-surface-dark font-medium',
      this.userClass(),
    ),
  );

  protected readonly indicatorClass = computed(() =>
    cx(
      'h-[16px] w-[3px] shrink-0 rounded-[2px]',
      this.active() ? 'bg-primary' : 'invisible',
    ),
  );
}