import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component, computed, input,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { cx } from '../../../utils/cx';

export interface NavLinkItem {
  label: string;
  route: string;
  exact?: boolean;
}

export type NavTone = 'default' | 'on-dark';

export type NavAlign = 'start' | 'center' | 'stretch';

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav.html',
  styleUrl: './nav.css',
})

export class Nav {
  readonly items = input.required<readonly NavLinkItem[]>();
  readonly ariaLabel = input('Navegação secundária');
  readonly tone = input<NavTone>('default');
  readonly align = input<NavAlign>('start');
  readonly borderBottom = input(true, { transform: booleanAttribute });

  protected readonly listClass = computed(() =>
    this.tone() === 'on-dark' ? '' : 'border-border',
  );

  /** Em on-dark a linha de cada aba (2px) substitui o filete de 1px da lista. */
  protected readonly showListBorder = computed(
    () => this.borderBottom() && this.tone() !== 'on-dark',
  );

  protected readonly linkClass = computed(() =>
    cx(
      'nav-link border-b-2',
      this.tone() === 'on-dark' ? 'border-brand-off-white font-semibold' : 'border-transparent',
      'aria-[current=page]:border-primary aria-[current=page]:font-semibold',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current',
      this.tone() === 'on-dark'
        ? 'text-text-on-dark hover:text-text-on-dark aria-[current=page]:text-text-on-dark'
        : 'text-text-muted hover:text-text-main aria-[current=page]:text-text-main',
    ),
  );
}
