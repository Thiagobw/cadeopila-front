import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CardHeader } from './card-header';

@Component({
  imports: [CardHeader],
  template: `
    <app-card-header [title]="title" [subtitle]="subtitle()" [level]="level()" [class]="extra()">
      @if (withActions()) {
        <a card-header-actions data-testid="action" href="#">Ver tudo</a>
      }
    </app-card-header>
  `,
})
class Host {
  readonly title = 'Fluxo de caixa';
  readonly subtitle = signal<string | undefined>(undefined);
  readonly level = signal<2 | 3 | 4>(2);
  readonly extra = signal('');
  readonly withActions = signal(true);
}

@Component({
  imports: [CardHeader],
  template: `<app-card-header title="Algo" />`,
})
class StaticTitleHost {}

describe('CardHeader title nativo no host', () => {
  it('title estatico nao permanece como atributo no host e o titulo renderiza', async () => {
    await TestBed.configureTestingModule({ imports: [StaticTitleHost] }).compileComponents();
    const fixture = TestBed.createComponent(StaticTitleHost);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-card-header')!.hasAttribute('title')).toBe(false);
    expect(el.querySelector('[role="heading"]')!.textContent?.trim()).toBe('Algo');
  });
});

describe('CardHeader', () => {
  async function setup() {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el };
  }
  const cls = (e: Element) => e.className.toString().split(/\s+/);

  it('title por binding nao deixa atributo title no host', async () => {
    const { el } = await setup();
    expect(el.querySelector('app-card-header')!.hasAttribute('title')).toBe(false);
  });

  it('renderiza titulo com role heading e nivel 2 por padrao', async () => {
    const { el } = await setup();
    const h = el.querySelector('[role="heading"]') as HTMLElement;
    expect(h.textContent?.trim()).toBe('Fluxo de caixa');
    expect(h.getAttribute('aria-level')).toBe('2');
    expect(h.tagName.toLowerCase()).not.toMatch(/^h[1-6]$/);
    expect(cls(h)).toEqual(
      expect.arrayContaining(['text-[20px]', 'leading-[25px]', 'font-semibold', 'text-text-main', 'min-w-0']),
    );
  });

  it.each([3, 4] as const)('aplica nivel %s', async (lvl) => {
    const { fixture, el } = await setup();
    fixture.componentInstance.level.set(lvl);
    await fixture.whenStable();
    expect(el.querySelector('[role="heading"]')!.getAttribute('aria-level')).toBe(String(lvl));
  });

  it('layout da raiz', async () => {
    const { el } = await setup();
    const root = el.querySelector('app-card-header > div') as HTMLElement;
    expect(cls(root)).toEqual(
      expect.arrayContaining(['flex', 'items-center', 'justify-between', 'gap-[12px]', 'min-h-[31px]']),
    );
    expect(cls(el.querySelector('app-card-header')!)).toContain('block');
  });

  it('omite subtitulo quando ausente', async () => {
    const { el } = await setup();
    expect(el.querySelector('[data-subtitle]')).toBeNull();
  });

  it('renderiza subtitulo muted abaixo do titulo', async () => {
    const { fixture, el } = await setup();
    fixture.componentInstance.subtitle.set('Ultimos 7 dias');
    await fixture.whenStable();
    const sub = el.querySelector('[data-subtitle]') as HTMLElement;
    expect(sub.textContent?.trim()).toBe('Ultimos 7 dias');
    expect(cls(sub)).toEqual(
      expect.arrayContaining(['text-[13px]', 'leading-[18px]', 'text-text-muted', 'mt-[2px]']),
    );
  });

  it('projeta acoes no slot', async () => {
    const { el } = await setup();
    const actions = el.querySelector('[data-actions]') as HTMLElement;
    expect(actions.querySelector('[data-testid="action"]')).toBeTruthy();
    expect(cls(actions)).toEqual(expect.arrayContaining(['shrink-0', 'flex-wrap']));
  });

  it('wrapper de acoes fica :empty sem acoes (sem espaco)', async () => {
    const { fixture, el } = await setup();
    fixture.componentInstance.withActions.set(false);
    await fixture.whenStable();
    const actions = el.querySelector('[data-actions]') as HTMLElement;
    expect(actions.matches(':empty')).toBe(true);
    expect(actions.childElementCount).toBe(0);
  });

  it('titulo quebra sem estourar (min-w-0 e wrap anywhere)', async () => {
    const { el } = await setup();
    const group = el.querySelector('[data-text]') as HTMLElement;
    expect(cls(group)).toContain('min-w-0');
    expect(cls(el.querySelector('[role="heading"]')!)).toContain('wrap-anywhere');
  });

  it('aplica class do usuario na raiz via cx', async () => {
    const { fixture, el } = await setup();
    fixture.componentInstance.extra.set('mb-4');
    await fixture.whenStable();
    expect(cls(el.querySelector('app-card-header > div')!)).toContain('mb-4');
  });
});
