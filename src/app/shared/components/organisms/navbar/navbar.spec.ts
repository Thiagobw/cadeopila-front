import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Navbar, type NavbarAppearance } from './navbar';

@Component({
  imports: [Navbar],
  template: `
    <app-navbar [appearance]="appearance()">
      <span navbar-leading data-testid="leading">Marca</span>
      <nav navbar-center data-testid="center">Links</nav>
      <button navbar-actions data-testid="actions">Entrar</button>
    </app-navbar>
  `,
})
class Host {
  readonly appearance = signal<NavbarAppearance>('surface');
}

@Component({
  imports: [Navbar],
  template: `
    <app-navbar>
      <nav navbar-center><a href="#recursos">Recursos</a><a href="#faq">FAQ</a></nav>
    </app-navbar>
  `,
})
class AnchorsHost {}

describe('Navbar', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  const root = () => el.querySelector('header') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('renderiza um header semantico como raiz', () => {
    expect(root()).toBeTruthy();
    expect(root().parentElement?.tagName.toLowerCase()).toBe('app-navbar');
  });

  it('usa aparencia surface por padrao', async () => {
    const bare = TestBed.createComponent(Navbar);
    await bare.whenStable();
    expect(bare.componentInstance.appearance()).toBe('surface');
    expect(root().classList.contains('navbar--surface')).toBe(true);
    expect(root().classList.contains('navbar--overlay')).toBe(false);
    expect(root().classList.contains('bg-surface')).toBe(true);
  });

  it('aplica classes distintas na aparencia overlay', async () => {
    fixture.componentInstance.appearance.set('overlay');
    await fixture.whenStable();
    expect(root().classList.contains('navbar--overlay')).toBe(true);
    expect(root().classList.contains('navbar--surface')).toBe(false);
    expect(root().classList.contains('bg-surface')).toBe(false);
    expect(root().classList.contains('bg-surface-dark')).toBe(true);
    expect(root().classList.contains('text-text-on-dark')).toBe(true);
  });

  it('projeta os tres slots nas suas areas', () => {
    const leading = el.querySelector('.navbar__leading [data-testid="leading"]');
    const center = el.querySelector('.navbar__center [data-testid="center"]');
    const actions = el.querySelector('.navbar__actions [data-testid="actions"]');
    expect(leading?.textContent).toBe('Marca');
    expect(center?.textContent).toBe('Links');
    expect(actions?.textContent).toBe('Entrar');
  });

  it('nao impoe nav na casca', () => {
    expect(root().querySelectorAll('nav').length).toBe(1);
    expect(root().querySelector('.navbar__center')?.tagName.toLowerCase()).not.toBe('nav');
  });

  it('projeta ancoras no slot navbar-center preservando href e texto', async () => {
    const anchors = TestBed.createComponent(AnchorsHost);
    await anchors.whenStable();
    const links = Array.from(
      (anchors.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
        '.navbar__center a',
      ),
    );
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#recursos', '#faq']);
    expect(links.map((a) => a.textContent)).toEqual(['Recursos', 'FAQ']);
  });
});
