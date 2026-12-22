import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthLayout } from './auth-layout';

describe('AuthLayout', () => {
  let fixture: ComponentFixture<AuthLayout>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthLayout],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthLayout);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders exactly one <main> and one <router-outlet>', () => {
    expect(el.querySelectorAll('main').length).toBe(1);
    expect(el.querySelectorAll('router-outlet').length).toBe(1);
    expect(el.querySelector('main router-outlet')).toBeTruthy();
  });

  it('renders the decorative photo layer hidden from assistive tech', () => {
    const photo = el.querySelector('.auth-layout__photo');
    expect(photo).toBeTruthy();
    expect(photo!.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the auth brand lockup', () => {
    const brand = el.querySelector('app-brand-lockup');
    expect(brand).toBeTruthy();
    expect(brand!.getAttribute('data-variant')).toBe('auth');
  });

  it('renders a stretched app-nav with login and signup links', () => {
    const nav = el.querySelector('app-nav nav');
    expect(nav).toBeTruthy();
    expect(nav!.getAttribute('aria-label')).toBe('Acesso');
    expect(el.querySelector('app-nav ul')!.getAttribute('data-align')).toBe('stretch');
    const links = Array.from(el.querySelectorAll('app-nav a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/auth/login', '/auth/signup']);
    expect(links.map((a) => a.textContent!.trim())).toEqual(['Entrar', 'Criar conta']);
    expect(el.querySelector('[role="tab"]')).toBeNull();
  });

  it('only links to routes that exist in the bottom region', () => {
    const links = Array.from(el.querySelectorAll('.auth-layout__links a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/']);
    expect(links[0].textContent!.trim()).toBe('Voltar ao início');
    expect(el.textContent).not.toContain('Privacidade');
    expect(el.textContent).not.toContain('Termos');
  });

  it('does not render a caption projection slot', () => {
    expect(el.querySelector('.auth-layout__caption')).toBeNull();
  });

  it('renders the nav in the on-dark tone over the glass panel', () => {
    const nav = el.querySelector('app-nav nav')!;
    expect(nav.getAttribute('data-tone')).toBe('on-dark');
    const link = el.querySelector('app-nav a')!;
    expect(link.classList).toContain('aria-[current=page]:text-text-on-dark');
  });
});

describe('AuthLayout CSS contract', () => {
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthLayout],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AuthLayout);
    document.body.appendChild(fixture.nativeElement);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => el.remove());

  it('defines the auth photo custom property on the layout', () => {
    const layout = el.querySelector('.auth-layout')!;
    const value = getComputedStyle(layout).getPropertyValue('--auth-layout-photo');
    expect(value).toContain('/images/auth/auth-photo.webp');
  });

  it('scrolls internally so content is not clipped under an overflow-hidden body', () => {
    const style = getComputedStyle(el.querySelector('.auth-layout')!);
    expect(style.overflowY).toBe('auto');
    expect(style.isolation).toBe('isolate');
  });

  it('reserves room for the brand lockup beside the panel at >=768px', () => {
    // O viewport do runner pode ser <768px: le a regra da media query direto das folhas.
    const declarations: string[] = [];
    const collect = (rules: CSSRuleList, inDesktopMedia: boolean): void => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSMediaRule) {
          collect(rule.cssRules, rule.conditionText.includes('768px'));
        } else if (
          inDesktopMedia &&
          rule instanceof CSSStyleRule &&
          rule.selectorText.includes('.auth-layout__panel') &&
          !rule.selectorText.includes('>')
        ) {
          declarations.push(rule.style.getPropertyValue('inline-size'));
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        collect(sheet.cssRules, false);
      } catch {
        // folha cross-origin: ignora
      }
    }
    const inlineSize = declarations.find((d) => d.length > 0) ?? '';
    expect(inlineSize).toContain('554px');
    expect(inlineSize.replace(/\s+/g, '')).toContain('calc(100%-280px)');
  });

  it('gives the footer links a visible on-dark focus ring', () => {
    // :focus-visible nao e simulavel de forma confiavel: le a regra direto das folhas.
    let outline = '';
    let offset = '';
    const collect = (rules: CSSRuleList): void => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSMediaRule) {
          collect(rule.cssRules);
        } else if (
          rule instanceof CSSStyleRule &&
          rule.selectorText.includes('.auth-layout__links') &&
          rule.selectorText.includes(':focus-visible')
        ) {
          outline = rule.style.getPropertyValue('outline');
          offset = rule.style.getPropertyValue('outline-offset');
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        collect(sheet.cssRules);
      } catch {
        // folha cross-origin: ignora
      }
    }
    expect(outline.replace(/\s+/g, ' ')).toContain('2px solid');
    expect(outline).toContain('var(--color-text-on-dark)');
    expect(offset).toBe('2px');
  });

  it('keeps the photo pinned behind the content', () => {
    const style = getComputedStyle(el.querySelector('.auth-layout__photo')!);
    expect(style.position).toBe('fixed');
    expect(style.zIndex).toBe('-1');
  });
});
