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
    sources.forEach((src) => expect(src.startsWith('/images/') && !src.startsWith('//'), src).toBe(true));
  });

  it('serves the hero photo as WebP', () => {
    const hero = el.querySelector<HTMLImageElement>('#inicio img')!;
    expect(hero.getAttribute('src')).toBe('/images/landing/hero-photo.webp');
  });

  it('gives both CTAs the primary hover token', () => {
    const hero = el.querySelector('#inicio .landing-page__cta--primary')!;
    const banner = el.querySelector('.landing-page__banner-action')!;
    expect(hero.classList).toContain('hover:bg-primary-hover');
    expect(banner.classList).toContain('hover:bg-primary-hover');
  });

  it('keeps the login action on the dark fill with the mostarda border', () => {
    const login = el.querySelector('.landing-page__login')!;
    expect(login.classList).toContain('bg-surface-dark');
    expect(login.classList).toContain('border-brand-mostarda');
    expect(login.classList).toContain('text-text-on-dark');
  });
});

describe('LandingPage CSS contract (navbar)', () => {
  type Rule = { selector: string; media: string; style: CSSStyleDeclaration };

  function rules(): Rule[] {
    const out: Rule[] = [];
    const collect = (list: CSSRuleList, media: string): void => {
      for (const rule of Array.from(list)) {
        if (rule instanceof CSSMediaRule) collect(rule.cssRules, rule.conditionText);
        else if (rule instanceof CSSStyleRule) {
          out.push({ selector: rule.selectorText, media, style: rule.style });
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        collect(sheet.cssRules, '');
      } catch {
        // folha cross-origin: ignora
      }
    }
    return out;
  }

  const base = (needle: string) =>
    rules().filter(
      (r) => r.media === '' && r.selector.includes(needle) && !r.selector.includes(':focus'),
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingPage],
      providers: [provideRouter([])],
    }).compileComponents();
    const f = TestBed.createComponent(LandingPage);
    await f.whenStable();
  });

  it('sizes the login button 41px tall (padding 10px 13px + 1px border, line-height 19px, 1px border, radius 8px)', () => {
    const r = base('.landing-page__login').find((x) => x.style.getPropertyValue('padding'));
    expect(r).toBeDefined();
    expect(r!.style.getPropertyValue('padding').replace(/\s+/g, ' ')).toBe('10px 13px');
    expect(r!.style.getPropertyValue('line-height')).toBe('19px');
    expect(r!.style.getPropertyValue('border-width')).toBe('1px');
    expect(r!.style.getPropertyValue('border-radius')).toBe('8px');
    expect(r!.style.getPropertyValue('font-weight')).toBe('600');
  });

  it('matches the Figma link box (14px/21px medium, 4 + 21 + 5 + 2 + 1 = 33px)', () => {
    const r = base('.landing-page__nav-link').find((x) => x.style.getPropertyValue('font-size'));
    expect(r).toBeDefined();
    const st = r!.style;
    expect(st.getPropertyValue('font-size')).toBe('14px');
    expect(st.getPropertyValue('line-height')).toBe('21px');
    expect(st.getPropertyValue('font-weight')).toBe('500');
    expect(st.getPropertyValue('padding-top')).toBe('4px');
    expect(st.getPropertyValue('padding-bottom')).toBe('5px');
    expect(st.getPropertyValue('margin-bottom')).toBe('1px');
    expect(st.getPropertyValue('border-bottom')).toContain('2px solid');
  });

  const gapOf = (media: (m: string) => boolean): string =>
    rules()
      .filter((r) => r.selector.includes('.landing-page__nav-list') && media(r.media))
      .map((r) => r.style.getPropertyValue('gap') || r.style.getPropertyValue('column-gap'))
      .filter(Boolean)
      .pop() ?? '';

  it('spaces nav links 32px from 1024px up', () => {
    expect(gapOf((m) => m.includes('1024px') && !m.includes('max-width')).replace(/\s+/g, ' ')).toContain(
      '32px',
    );
  });

  it('tightens nav link spacing between 768px and 1023px to avoid collisions', () => {
    const gap = gapOf((m) => m.includes('768px') && m.includes('1023px')).replace(/\s+/g, ' ');
    const px = Number(/(\d+)px$/.exec(gap)?.[1]);
    expect(px).toBeGreaterThan(0);
    expect(px).toBeLessThanOrEqual(20);
  });
});
