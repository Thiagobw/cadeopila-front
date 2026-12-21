import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Cabecalho publico com CTA. Independente: nao importa Navbar nem outros organismos.
 *
 * Slots (ng-content):
 * - `[header-nav]`: barra de navegacao no topo, sobre o fundo (ex.: `<app-navbar header-nav appearance="overlay">`).
 * - `[header-bg]`: midia de fundo (camada absoluta a direita).
 * - `[header-title]`: titulo com realce seletivo, projetado dentro do unico h1. Ex.:
 *   `<span header-title>Seu <span class="text-brand-mostarda">dinheiro</span> em foco</span>`.
 *   Sem ele, `title` e usado como fallback. Nao envolva `[header-title]` em `@if`:
 *   o bloco condicional conta como conteudo projetado e suprime o fallback.
 * - `[header-actions]`: botoes/links de CTA.
 */
@Component({
  selector: 'app-header-cta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header-cta.html',
  styleUrl: './header-cta.css',
})
export class HeaderCta {
  readonly title = input<string>('');
  readonly subtitle = input<string>();
  readonly eyebrow = input<string>();
  readonly footerCaption = input<string>();
  // Fallback opcional de fundo; o slot [header-bg] e a via preferida.
  readonly imageSrc = input<string>();
  // Alt vazio marca a imagem como decorativa.
  readonly imageAlt = input('');
}
