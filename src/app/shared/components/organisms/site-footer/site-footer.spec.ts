import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterLink } from '@angular/router';

import { SiteFooter, type SiteFooterLink } from './site-footer';

@Component({
  imports: [SiteFooter],
  template: `
    <app-site-footer
      [links]="links"
      loginRoute="/login"
      [signature]="signature()"
      [loginLabel]="loginLabel()"
    />
  `,
})
class Host {
  links: SiteFooterLink[] = [
    { label: 'Recursos', href: '#recursos' },
    { label: 'Planos', href: '#planos' },
    { label: 'Preços', route: '/precos' },
    { label: 'Sobre', route: '/', fragment: 'sobre' },
  ];
  readonly signature = signal<string | null>(null);
  readonly loginLabel = signal('Entrar / Login');
}

describe('SiteFooter', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('renderiza um footer semantico como raiz', () => {
    const footer = el.querySelector('footer') as HTMLElement;
    expect(footer).toBeTruthy();
    expect(footer.parentElement?.tagName.toLowerCase()).toBe('app-site-footer');
  });

  it('renderiza o brand lockup na variante footer', () => {
    const brand = el.querySelector('app-brand-lockup') as HTMLElement;
    expect(brand).toBeTruthy();
    expect(brand.getAttribute('data-variant')).toBe('footer');
  });

  it('renderiza links dentro de nav/ul com hrefs corretos', () => {
    const nav = el.querySelector('nav[aria-label="Links do rodapé"]') as HTMLElement;
    expect(nav).toBeTruthy();
    const anchors = Array.from(nav.querySelectorAll('ul > li > a'));
    expect(anchors.map((a) => a.textContent?.trim())).toEqual([
      'Recursos', 'Planos', 'Preços', 'Sobre',
    ]);
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual([
      '#recursos', '#planos', '/precos', '/#sobre',
    ]);
  });

  it('usa RouterLink para links com route e href nativo para os demais', () => {
    const debugAnchors = fixture.debugElement
      .queryAll(By.css('nav[aria-label="Links do rodapé"] a'));
    expect(debugAnchors.map((d) => d.injector.get(RouterLink, null) !== null)).toEqual([
      false, false, true, true,
    ]);
  });

  it('route tem precedencia sobre href e fragment vira #fragmento', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.links = [
      { label: 'Misto', route: '/interno', fragment: 'x', href: '/externo' } as unknown as SiteFooterLink,
    ];
    f.detectChanges();
    const a = (f.nativeElement as HTMLElement).querySelector(
      'nav[aria-label="Links do rodapé"] a',
    )!;
    expect(a.getAttribute('href')).toBe('/interno#x');
  });

  it('renderiza acesso ao login com routerLink e rotulo padrao', () => {
    const login = el.querySelector('a.site-footer__login') as HTMLAnchorElement;
    expect(login.getAttribute('href')).toBe('/login');
    expect(login.textContent?.trim()).toBe('Entrar / Login');
  });

  it('aceita rotulo de login customizado', async () => {
    fixture.componentInstance.loginLabel.set('Acessar');
    await fixture.whenStable();
    expect(el.querySelector('a.site-footer__login')?.textContent?.trim()).toBe('Acessar');
  });

  it('omite a assinatura quando null', () => {
    expect(el.querySelector('.site-footer__signature')).toBeNull();
  });

  it('renderiza a assinatura quando informada', async () => {
    fixture.componentInstance.signature.set('Feito por equipe');
    await fixture.whenStable();
    const sig = el.querySelector('p.site-footer__signature');
    expect(sig?.textContent?.trim()).toBe('Feito por equipe');
  });

  describe('CSS contract: focus ring on dark', () => {
    const focusRule = (needle: string): CSSStyleDeclaration | undefined => {
      let found: CSSStyleDeclaration | undefined;
      const collect = (list: CSSRuleList): void => {
        for (const rule of Array.from(list)) {
          if (rule instanceof CSSMediaRule) collect(rule.cssRules);
          else if (
            rule instanceof CSSStyleRule &&
            rule.selectorText.includes(needle) &&
            rule.selectorText.includes(':focus-visible') &&
            rule.style.getPropertyValue('outline')
          ) {
            found = rule.style;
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
      return found;
    };

    it.each(['.site-footer__link', '.site-footer__login'])(
      'gives %s a 2px on-dark outline on :focus-visible',
      (selector) => {
        const style = focusRule(selector);
        expect(style, selector).toBeDefined();
        expect(style!.getPropertyValue('outline').replace(/\s+/g, ' ')).toContain('2px solid');
        expect(style!.getPropertyValue('outline')).toContain('var(--color-text-on-dark)');
        expect(style!.getPropertyValue('outline-offset')).toBe('2px');
      },
    );

    it('rounds only the link focus ring; the login keeps its own 8px radius', () => {
      const radii: Record<string, string> = {};
      const collect = (list: CSSRuleList): void => {
        for (const rule of Array.from(list)) {
          if (rule instanceof CSSMediaRule) collect(rule.cssRules);
          else if (rule instanceof CSSStyleRule && rule.selectorText.includes(':focus-visible')) {
            const radius = rule.style.getPropertyValue('border-radius');
            if (!radius) continue;
            for (const name of ['.site-footer__link', '.site-footer__login']) {
              if (rule.selectorText.includes(name)) radii[name] = radius;
            }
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
      expect(radii['.site-footer__link']).toBe('2px');
      expect(radii['.site-footer__login']).toBeUndefined();
    });
  });
});
