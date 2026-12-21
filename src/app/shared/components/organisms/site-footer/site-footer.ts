import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BrandLockup } from '../../molecules/brand-lockup/brand-lockup';

export interface SiteFooterLink {
  label: string;
  href: string;
}

@Component({
  selector: 'app-site-footer',
  imports: [BrandLockup, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  readonly links = input.required<SiteFooterLink[]>();
  readonly loginRoute = input.required<string>();
  readonly loginLabel = input('Entrar / Login');
  readonly signature = input<string | null>(null);
}
