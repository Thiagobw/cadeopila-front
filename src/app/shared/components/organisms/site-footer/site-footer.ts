import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BrandLockup } from '../../molecules/brand-lockup/brand-lockup';

interface SiteFooterLinkBase {
  label: string;
}

/** Ancora/URL externa: renderizada como `<a [href]>` nativo (recarrega a pagina). */
export interface SiteFooterHrefLink extends SiteFooterLinkBase {
  href: string;
  route?: never;
  fragment?: never;
}

/**
 * Rota interna: renderizada com `routerLink` (+ `fragment`), sem reload.
 * Precedencia: se `route` estiver presente (inclusive em dados nao tipados), vence `href`.
 */
export interface SiteFooterRouteLink extends SiteFooterLinkBase {
  route: string;
  fragment?: string;
  href?: never;
}

export type SiteFooterLink = SiteFooterHrefLink | SiteFooterRouteLink;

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

  protected linkKey(link: SiteFooterLink): string {
    return link.route !== undefined ? `r:${link.route}#${link.fragment ?? ''}` : `h:${link.href}`;
  }
}
