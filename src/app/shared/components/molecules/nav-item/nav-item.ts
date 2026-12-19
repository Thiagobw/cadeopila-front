import {
  booleanAttribute, ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { cx } from '../../../utils/cx';

@Component({
  selector: 'app-nav-item',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-item.html',
  styleUrl: './nav-item.css',
  host: {
    class: 'contents',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
  },
})
export class NavItem {
  readonly route = input.required<string>();
  readonly exact = input(false, { transform: booleanAttribute });
  readonly id = input<string | undefined>(undefined);
  readonly target = input<string | undefined>(undefined);
  readonly rel = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly userClass = input<string>('', { alias: 'class' });

  protected readonly computedClass = computed(() =>
    cx(
      'group flex w-full min-w-0 items-center gap-[9px]',
      'rounded-[8px] px-[12px] py-[10px]',
      'font-[family-name:Inter,system-ui,sans-serif]',
      'text-[13px] leading-[18px] text-text-on-dark no-underline',
      'bg-surface-dark font-medium',
      'aria-[current=page]:bg-secondary aria-[current=page]:font-semibold',
      'focus-visible:outline-2 focus-visible:-outline-offset-2',
      'focus-visible:outline-primary',
      this.userClass(),
    ),
  );
}