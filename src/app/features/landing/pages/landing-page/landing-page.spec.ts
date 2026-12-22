import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';
import { By } from '@angular/platform-browser';

import { PUBLIC_SECTION_LINKS } from '../../../../layouts/public-layout/public-layout';
import { LandingPage } from './landing-page';

describe('LandingPage', () => {
  let fixture: ComponentFixture<LandingPage>;
  let el: HTMLElement;

  const fragmentOf = (a: Element) =>
    fixture.debugElement.query(By.directive(RouterLink)) &&
    fixture.debugElement.queryAll(By.directive(RouterLink)).find((d) => d.nativeElement === a)
      ?.injector.get(RouterLink).fragment;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(LandingPage);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('renders the five section ids', () => {
    for (const id of ['inicio', 'recursos', 'demonstracao', 'sobre', 'faq']) {
      expect(el.querySelector(`#${id}`), id).not.toBeNull();
    }
  });

  it('does not render a second main landmark', () => {
    expect(el.querySelector('main')).toBeNull();
  });

  it('renders the hero with eyebrow, subtitle, caption and a single h1', () => {
    const hero = el.querySelector('#inicio')!;
    expect(hero.textContent).toContain('API DE GESTÃO FINANCEIRA');
    expect(hero.textContent).toContain(
      'Uma API para organizar receitas e despesas, acompanhar saldos e visualizar metas de economia.',
    );
    expect(hero.textContent).toContain('CADEOPILA  /  FINANÇAS DO DIA A DIA');
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Seu dinheiro em foco',
    );
  });

  it('highlights hero words with the mostarda token class', () => {
    const marked = Array.from(el.querySelectorAll('h1 .text-brand-mostarda')).map((s) =>
      s.textContent?.trim(),
    );
    expect(marked).toEqual(['dinheiro', 'foco']);
  });

  it('renders navbar anchors with the public section fragments', () => {
    const navLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-navbar a')).filter((a) =>
      PUBLIC_SECTION_LINKS.some((l) => l.label === a.textContent?.trim()),
    );
    expect(navLinks.map((a) => a.textContent?.trim())).toEqual(
      PUBLIC_SECTION_LINKS.map((l) => l.label),
    );
    navLinks.forEach((a, i) => {
      expect(fragmentOf(a)).toBe(PUBLIC_SECTION_LINKS[i].fragment);
      expect(a.getAttribute('href')).toBe(`/#${PUBLIC_SECTION_LINKS[i].fragment}`);
    });
  });

  it('does not hard-code aria-current on any navbar link', () => {
    const inicio = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-navbar a')).find(
      (a) => a.textContent?.trim() === 'Início',
    )!;
    expect(inicio.hasAttribute('aria-current')).toBe(false);
    expect(el.querySelector('app-navbar [aria-current]')).toBeNull();
  });

  it('links the navbar login action to /auth/login', () => {
    const login = Array.from(el.querySelectorAll<HTMLAnchorElement>('app-navbar a')).find((a) =>
      a.textContent?.includes('Entrar'),
    )!;
    expect(login.textContent?.replace(/\s+/g, ' ').trim()).toBe('Entrar / Login');
    expect(login.getAttribute('href')).toBe('/auth/login');
  });

  it('renders the brand lockup linking to the home page', () => {
    const brand = el.querySelector('app-navbar app-brand-lockup a');
    expect(brand?.getAttribute('href')).toBe('/');
  });

  it('renders hero CTAs with fragment targets', () => {
    const actions = Array.from(el.querySelectorAll<HTMLAnchorElement>('#inicio .landing-page__cta'));
    expect(actions.map((a) => a.textContent?.trim())).toEqual(['Ver demonstração', 'Explorar recursos']);
    expect(actions.map(fragmentOf)).toEqual(['demonstracao', 'recursos']);
    expect(actions[0].querySelector('app-icon')).not.toBeNull();
  });

  it('renders the feature grid with three items and its eyebrow', () => {
    const grid = el.querySelector('#recursos')!;
    expect(grid.textContent).toContain('01  /  RECURSOS');
    expect(grid.querySelectorAll('app-feature-card').length).toBe(3);
    expect(grid.querySelector('h2')?.textContent?.trim()).toBe('Controle o presente. Planeje o futuro.');
  });

  it('renders the showcase with the demo panel, badge and eyebrow', () => {
    const section = el.querySelector('#demonstracao')!;
    expect(section.textContent).toContain('02  /  DEMONSTRAÇÃO');
    expect(section.querySelector('h2')?.textContent?.trim()).toBe('O mês inteiro, em um só painel.');
    expect(section.querySelector('app-badge')?.textContent).toContain('Dados fictícios');
    expect(section.querySelector('app-demo-panel')).not.toBeNull();
  });

  it('renders the about section with an accessible goal progress bar', () => {
    const section = el.querySelector('#sobre')!;
    expect(section.textContent).toContain('03  /  SOBRE O CADEOPILA');
    expect(section.textContent).toContain('Reserva de emergência');
    expect(section.textContent).toContain('R$ 3.100 de R$ 5.000');
    expect(section.textContent).toContain('62% concluído');
    const bar = section.querySelector('[role="progressbar"]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('62');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-label')).toBeTruthy();
  });

  it('renders three faq items with the first one expanded', () => {
    const section = el.querySelector('#faq')!;
    expect(section.textContent).toContain('04  /  FAQ');
    const buttons = Array.from(section.querySelectorAll('button'));
    expect(buttons.length).toBe(3);
    expect(buttons.map((b) => b.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false']);
    expect(buttons[0].textContent?.trim()).toBe('Preciso entrar para ver a demonstração?');
  });

  it('renders the CTA banner action pointing to the demonstration fragment', () => {
    const banner = el.querySelector('app-cta-banner')!;
    expect(banner.textContent).toContain('Veja o que seu saldo já conta.');
    const action = banner.querySelector<HTMLAnchorElement>('.landing-page__banner-action')!;
    expect(action.textContent?.trim()).toBe('Ver demonstração');
    expect(fragmentOf(action)).toBe('demonstracao');
    expect(action.querySelector('app-icon')).not.toBeNull();
  });

  it('uses only local image assets', () => {
    const sources = Array.from(el.querySelectorAll('img')).map((i) => i.getAttribute('src') ?? '');
    expect(sources.length).toBeGreaterThan(0);
    sources.forEach((src) => expect(src.startsWith('/images/landing/'), src).toBe(true));
  });
});
