import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component, input,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface NavLinkItem {
  label: string;
  route: string;
  exact?: boolean;
}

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
  readonly align = input<NavAlign>('start');
  readonly borderBottom = input(true, { transform: booleanAttribute });
}