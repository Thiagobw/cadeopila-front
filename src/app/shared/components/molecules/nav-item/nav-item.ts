import {
  booleanAttribute, ChangeDetectionStrategy,
  Component, computed, input, output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { cx } from '../../../utils/cx';

@Component({
  selector: 'app-nav-item',
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive],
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
  /**
   * Modos: com `route` = link; sem `route` = botao de acao (emite `activated`);
   * `disabled` = item inerte (sem href/navegacao), com dica em `hint`.
   */
  readonly route = input<string | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly hint = input<string | undefined>(undefined);
  readonly activated = output<void>();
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

  protected readonly disabledClass = computed(() =>
    cx(this.computedClass(), 'cursor-not-allowed opacity-60'),
  );

  protected readonly disabledTitle = computed(() => this.hint() || 'Em breve');
}