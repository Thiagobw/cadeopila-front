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
    expect(root().classList.contains('text-text-on-dark')).toBe(true);
  });

  it('overlay e transparente: nao aplica fundo opaco sobre a foto do hero', async () => {
    fixture.componentInstance.appearance.set('overlay');
    await fixture.whenStable();
    expect(root().classList.contains('bg-surface-dark')).toBe(false);
    expect(root().classList.contains('bg-surface')).toBe(false);
    expect(Array.from(root().classList).some((c) => c.startsWith('bg-'))).toBe(false);
  });

  it('surface permanece inalterada', () => {
    const classes = Array.from(root().classList);
    for (const c of ['navbar--surface', 'bg-surface', 'border-b', 'border-border', 'px-[34px]', 'py-4']) {
      expect(classes, c).toContain(c);
    }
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

@Component({
  imports: [Navbar],
  template: `
    <app-navbar appearance="overlay">
      <span navbar-leading>Marca</span>
      <button navbar-actions>Entrar</button>
    </app-navbar>
  `,
})
class EmptyCenterHost {}

describe('Navbar CSS contract (overlay)', () => {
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.componentInstance.appearance.set('overlay');
    await f.whenStable();
  });

  it('centraliza o grupo central em grade de 3 colunas a partir de 768px', () => {
    const grid = rules().filter(
      (r) =>
        r.media.includes('768px') &&
        r.selector.includes('.navbar--overlay') &&
        r.style.getPropertyValue('display') === 'grid',
    );
    expect(grid.length).toBeGreaterThan(0);
    const cols = grid[0].style.getPropertyValue('grid-template-columns').replace(/\s+/g, ' ');
    expect(cols).toBe('minmax(max-content, 1fr) auto minmax(max-content, 1fr)');
  });

  it('alinha as acoes ao fim da grade sem margem automatica a partir de 768px', () => {
    const actions = rules().filter(
      (r) => r.media.includes('768px') && r.selector.includes('.navbar__actions'),
    );
    expect(actions.some((r) => r.style.getPropertyValue('justify-self') === 'end')).toBe(true);
    expect(
      actions.some((r) => r.style.getPropertyValue('margin-inline-start') === '0px'),
    ).toBe(true);
  });

  it('fixa leading, center e actions nas colunas 1, 2 e 3 a partir de 768px', () => {
    const col = (slot: string) =>
      rules()
        .filter(
          (r) =>
            r.media.includes('768px') &&
            r.selector.includes('.navbar--overlay') &&
            r.selector.includes(slot),
        )
        .map((r) => r.style.getPropertyValue('grid-column'))
        .find(Boolean);
    expect(col('.navbar__leading')).toBe('1');
    expect(col('.navbar__center')).toBe('2');
    expect(col('.navbar__actions')).toBe('3');
  });

  it('com o centro vazio, as acoes continuam na coluna 3 (slot vazio nao desloca colunas)', async () => {
    const f = TestBed.createComponent(EmptyCenterHost);
    await f.whenStable();
    const host = f.nativeElement as HTMLElement;
    expect(host.querySelector('.navbar__center')!.children.length).toBe(0);
    expect(host.querySelector('.navbar__actions button')).not.toBeNull();
    const actionsCol = rules()
      .filter(
        (r) =>
          r.media.includes('768px') &&
          r.selector.includes('.navbar--overlay') &&
          r.selector.includes('.navbar__actions'),
      )
      .map((r) => r.style.getPropertyValue('grid-column'))
      .find(Boolean);
    expect(actionsCol).toBe('3');
  });
});
