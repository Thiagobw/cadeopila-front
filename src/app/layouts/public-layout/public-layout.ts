import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import {
  SiteFooter,
  SiteFooterLink,
} from '../../shared/components/organisms/site-footer/site-footer';

/**
 * Ids de secao da Home (rota raiz). A navbar publica pertence a LandingPage
 * (`<app-header-cta>` / slot `[header-nav]`); este layout so a reutiliza no rodape.
 */
export const PUBLIC_SECTION_LINKS: readonly { readonly label: string; readonly fragment: string }[] = [
  { label: 'Início', fragment: 'inicio' },
  { label: 'Recursos', fragment: 'recursos' },
  { label: 'Demonstração', fragment: 'demonstracao' },
  { label: 'Sobre', fragment: 'sobre' },
  { label: 'FAQ', fragment: 'faq' },
];

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, SiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.css',
})
export class PublicLayout {
  protected readonly loginRoute = '/auth/login';

  /** Rodape: links internos via routerLink (sem reload). */
  protected readonly footerLinks: SiteFooterLink[] = PUBLIC_SECTION_LINKS.map((link) => ({
    label: link.label,
    route: '/',
    fragment: link.fragment,
  }));
}
