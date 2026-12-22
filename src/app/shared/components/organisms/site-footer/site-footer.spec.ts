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
});
