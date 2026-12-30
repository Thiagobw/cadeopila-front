import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Header } from './header';

@Component({
  imports: [Header],
  template: `
    <app-header [eyebrow]="eyebrow()" [title]="title" [description]="description()">
      @if (withActions()) {
        <button header-actions data-testid="action">Novo</button>
      }
    </app-header>
  `,
})
class Host {
  readonly title = 'Painel de contas';
  readonly eyebrow = signal<string | undefined>(undefined);
  readonly description = signal<string | undefined>(undefined);
  readonly withActions = signal(true);
}

describe('Header', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('renderiza header semantico como raiz', () => {
    const root = el.querySelector('header') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.parentElement?.tagName.toLowerCase()).toBe('app-header');
  });

  it('renderiza o titulo em h1', () => {
    const h1 = el.querySelectorAll('h1');
    expect(h1.length).toBe(1);
    expect(h1[0].textContent?.trim()).toBe('Painel de contas');
  });

  it('omite o eyebrow quando ausente', () => {
    expect(el.querySelector('.workspace-header__eyebrow')).toBeNull();
  });

  it('renderiza o eyebrow quando informado', async () => {
    fixture.componentInstance.eyebrow.set('Financas');
    await fixture.whenStable();
    expect(el.querySelector('.workspace-header__eyebrow')?.textContent?.trim()).toBe('Financas');
  });

  it('omite a descricao quando ausente', () => {
    expect(el.querySelector('.workspace-header__description')).toBeNull();
  });

  it('renderiza a descricao quando informada', async () => {
    fixture.componentInstance.description.set('Resumo do mes');
    await fixture.whenStable();
    const p = el.querySelector('p.workspace-header__description');
    expect(p?.textContent?.trim()).toBe('Resumo do mes');
  });

  it('projeta o slot header-actions', () => {
    const action = el.querySelector('.workspace-header__actions [data-testid="action"]');
    expect(action?.textContent?.trim()).toBe('Novo');
  });

  it('nao renderiza breadcrumb', () => {
    expect(el.querySelector('nav')).toBeNull();
    expect(el.querySelector('ol')).toBeNull();
  });

  it('nao renderiza badge', () => {
    expect(el.querySelector('app-badge')).toBeNull();
  });
});

@Component({
  imports: [Header],
  template: `<app-header [appearance]="appearance()" eyebrow="Eyebrow" title="Titulo" description="Desc" />`,
})
class AppearanceHost {
  readonly appearance = signal<'default' | 'page'>('default');
}

describe('Header appearance', () => {
  let fixture: ComponentFixture<AppearanceHost>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppearanceHost] }).compileComponents();
    fixture = TestBed.createComponent(AppearanceHost);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  /** Le declaracoes das folhas (jsdom nao resolve shorthands/clamp de forma confiavel). */
  function declarations(selector: string): string {
    let out = '';
    const collect = (rules: CSSRuleList): void => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSMediaRule) collect(rule.cssRules);
        else if (
          rule instanceof CSSStyleRule &&
          rule.selectorText.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim() === selector
        ) {
          out += rule.style.cssText.replace(/\s+/g, '');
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
    return out;
  }

  it('default nao aplica o modificador page e mantem padding/borda proprios', () => {
    expect(el.querySelector('header')!.classList.contains('workspace-header--page')).toBe(false);
    const base = declarations('.workspace-header');
    expect(base).toContain('padding-block:16px');
    expect(base).toContain('padding-inline:clamp(16px,3vw,34px)');
    expect(base).toContain('border-block-end-width:1px');
    expect(declarations('.workspace-header__title')).toContain('font-size:28px');
  });

  it('page aplica o modificador e remove padding, borda e fundo proprios', async () => {
    fixture.componentInstance.appearance.set('page');
    await fixture.whenStable();
    expect(el.querySelector('header')!.classList.contains('workspace-header--page')).toBe(true);
    const page = declarations('.workspace-header--page');
    expect(page).toContain('padding:0');
    expect(page).toContain('border-block-end-width:0');
    expect(page).toContain('background:transparent');
  });

  it('page define titulo fluido (ate 51px), line-height 1.2 e letter-spacing -0.0176em, sem media query fixa', () => {
    const title = declarations('.workspace-header--page .workspace-header__title');
    // jsdom descarta clamp() com calc em font-size; a variavel intermediaria preserva o valor para inspecao.
    expect(title).toContain('--workspace-header-title-size:clamp(2rem,1rem+3.5vw,3.1875rem)');
    expect(title).toContain('font-size:var(--workspace-header-title-size)');
    expect(title).toContain('line-height:1.2');
    expect(title).toContain('letter-spacing:-0.0176em');
    expect(title).not.toContain('36px');
  });

  it('page define descricao 15px/20px e eyebrow 10px/14px com marca 2x12 e gap 7px', () => {
    const desc = declarations('.workspace-header--page .workspace-header__description');
    expect(desc).toContain('font-size:15px');
    expect(desc).toContain('line-height:20px');
    const eyebrow = declarations('.workspace-header--page .workspace-header__eyebrow');
    expect(eyebrow).toContain('font-size:10px');
    expect(eyebrow).toContain('font-weight:600');
    expect(eyebrow).toContain('line-height:14px');
    expect(eyebrow).toContain('letter-spacing:1.4px');
    expect(eyebrow).toContain('gap:7px');
    const mark = declarations('.workspace-header--page .workspace-header__eyebrow-mark');
    expect(mark).toContain('inline-size:2px');
    expect(mark).toContain('block-size:12px');
  });

  it('page usa gap de 6px entre eyebrow e titulo; eyebrow usa a cor ardosia e a marca terracota', async () => {
    fixture.componentInstance.appearance.set('page');
    await fixture.whenStable();
    expect(declarations('.workspace-header--page .workspace-header__text')).toContain('gap:6px');
    expect(el.querySelector('.workspace-header__eyebrow')!.classList.contains('text-brand-ardosia')).toBe(true);
    expect(el.querySelector('.workspace-header__eyebrow-mark')!.classList.contains('bg-brand-terracota')).toBe(true);
  });

  it('actions usam gap de 10px, quebram linha e alinham a direita sem estourar', () => {
    const actions = declarations('.workspace-header__actions');
    expect(actions).toContain('gap:10px');
    expect(actions).toContain('flex-wrap:wrap');
    expect(actions).toContain('margin-inline-start:auto');
    expect(actions).toContain('max-inline-size:100%');
  });
});
