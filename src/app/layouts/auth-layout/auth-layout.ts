import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { BrandLockup } from '../../shared/components/molecules/brand-lockup/brand-lockup';
import { Nav, NavLinkItem } from '../../shared/components/molecules/nav/nav';

export interface AuthLayoutLink {
  readonly label: string;
  /** Sem rota: renderizado como texto desabilitado (pagina ainda inexistente). */
  readonly route?: string;
}

/** Abas de acesso; a rota ativa e determinada pelo router. */
export const AUTH_NAV_ITEMS: readonly NavLinkItem[] = [
  { label: 'Entrar', route: '/auth/login', exact: true },
  { label: 'Criar conta', route: '/auth/signup', exact: true },
];

/** Rodape do painel. Privacidade/Termos ainda nao tem rota: ficam sem `route` (texto desabilitado). */
export const AUTH_FOOTER_LINKS: readonly AuthLayoutLink[] = [
  { label: 'Voltar ao início', route: '/' },
  { label: 'Privacidade' },
  { label: 'Termos' },
];

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, RouterLink, BrandLockup, Nav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.css',
})
export class AuthLayout {
  protected readonly navItems = AUTH_NAV_ITEMS;
  protected readonly footerLinks = AUTH_FOOTER_LINKS;
}
