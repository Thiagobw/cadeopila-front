import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderCta } from './header-cta';

@Component({
  imports: [HeaderCta],
  template: `
    <app-header-cta
      [title]="title()"
      [eyebrow]="eyebrow()"
      [subtitle]="subtitle()"
      [footerCaption]="footerCaption()"
      [imageSrc]="imageSrc()"
      [imageAlt]="imageAlt()"
    >
      <div header-nav data-testid="nav">Nav falsa</div>
      @if (projectBg()) {
        <img header-bg data-testid="bg" src="/img/projetada.jpg" alt="" />
      }
      <a header-actions class="projected-action" href="#start">Comecar</a>
    </app-header-cta>
  `,
})
class Host {
  readonly title = signal('Titulo de fallback');
  readonly eyebrow = signal<string | undefined>(undefined);
  readonly subtitle = signal<string | undefined>(undefined);
  readonly footerCaption = signal<string | undefined>(undefined);
  readonly imageSrc = signal<string | undefined>(undefined);
  readonly imageAlt = signal('');
  readonly projectBg = signal(true);
}

@Component({
  imports: [HeaderCta],
  template: `
    <app-header-cta title="Titulo de fallback">
      <span header-title data-testid="title">
        Seu <span class="text-brand-mostarda">dinheiro</span> em foco
      </span>
    </app-header-cta>
  `,
})
class HostWithTitle {}

@Component({
  imports: [HeaderCta],
  template: `<app-header-cta title="Sem acoes"></app-header-cta>`,
})
class HostWithoutActions {}

describe('HeaderCta', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  const update = async (fn: (h: Host) => void) => {
    fn(host);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host, HostWithTitle, HostWithoutActions] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('renderiza header semantico como raiz', () => {
    const root = el.querySelector('header') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.parentElement?.tagName.toLowerCase()).toBe('app-header-cta');
  });

  it('projeta o slot header-nav no topo, antes do conteudo principal', () => {
    const nav = el.querySelector('.header-cta__nav [data-testid="nav"]');
    expect(nav?.textContent?.trim()).toBe('Nav falsa');
    const navBox = el.querySelector('.header-cta__nav') as HTMLElement;
    const content = el.querySelector('.header-cta__content') as HTMLElement;
    expect(
      navBox.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('nao importa Navbar: nenhum app-navbar e renderizado internamente', () => {
    expect(el.querySelector('app-navbar')).toBeNull();
  });

  it('projeta o slot header-bg na camada de midia', () => {
    expect(el.querySelector('.header-cta__media [data-testid="bg"]')).toBeTruthy();
  });

  it('projeta o slot header-actions', () => {
    const action = el.querySelector('.header-cta__actions .projected-action');
    expect(action?.textContent?.trim()).toBe('Comecar');
  });

  it('usa title como fallback do h1 quando header-title esta ausente', () => {
    const h1 = el.querySelector('h1') as HTMLElement;
    expect(h1.textContent?.trim()).toBe('Titulo de fallback');
  });

  it('prioriza o titulo projetado e mantem um unico h1', async () => {
    const titled = TestBed.createComponent(HostWithTitle);
    await titled.whenStable();
    el = titled.nativeElement;
    expect(el.querySelectorAll('h1').length).toBe(1);
    const h1 = el.querySelector('h1') as HTMLElement;
    expect(h1.querySelector('[data-testid="title"]')).toBeTruthy();
    expect(h1.textContent).toContain('em foco');
    expect(h1.textContent).not.toContain('Titulo de fallback');
    expect(h1.querySelector('.text-brand-mostarda')?.textContent).toBe('dinheiro');
  });

  it('omite o eyebrow quando ausente e o renderiza quando informado', async () => {
    expect(el.querySelector('.header-cta__eyebrow')).toBeNull();
    await update((h) => h.eyebrow.set('Chamada'));
    expect(el.querySelector('p.header-cta__eyebrow')?.textContent?.trim()).toBe('Chamada');
  });

  it('omite o subtitulo quando ausente e o renderiza quando informado', async () => {
    expect(el.querySelector('.header-cta__subtitle')).toBeNull();
    await update((h) => h.subtitle.set('Subtitulo do hero'));
    expect(el.querySelector('p.header-cta__subtitle')?.textContent?.trim()).toBe(
      'Subtitulo do hero',
    );
  });

  it('omite a legenda inferior quando ausente e a renderiza quando informada', async () => {
    expect(el.querySelector('.header-cta__caption')).toBeNull();
    await update((h) => h.footerCaption.set('Cadeopila / Financas do dia a dia'));
    expect(el.querySelector('p.header-cta__caption')?.textContent?.trim()).toBe(
      'Cadeopila / Financas do dia a dia',
    );
  });

  it('omite a imagem fallback quando imageSrc ausente', () => {
    expect(el.querySelector('img.header-cta__image')).toBeNull();
  });

  it('renderiza imagem fallback com src e alt vazio (decorativa)', async () => {
    await update((h) => h.imageSrc.set('/img/hero.jpg'));
    const img = el.querySelector('img.header-cta__image') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('/img/hero.jpg');
    expect(img.getAttribute('alt')).toBe('');
  });

  it('usa o alt informado na imagem fallback', async () => {
    await update((h) => {
      h.imageSrc.set('/img/hero.jpg');
      h.imageAlt.set('Foto de equipe');
    });
    expect(
      (el.querySelector('img.header-cta__image') as HTMLImageElement).getAttribute('alt'),
    ).toBe('Foto de equipe');
  });

  it('conteiner de acoes vazio sem [header-actions]', async () => {
    const bare = TestBed.createComponent(HostWithoutActions);
    await bare.whenStable();
    const actions = (bare.nativeElement as HTMLElement).querySelector(
      '.header-cta__actions',
    ) as HTMLElement;
    expect(actions).toBeTruthy();
    expect(actions.childNodes.length).toBe(0);
    expect(actions.children.length).toBe(0);
  });

  it('conteiner de acoes contem o elemento projetado', () => {
    const actions = el.querySelector('.header-cta__actions') as HTMLElement;
    expect(actions.children.length).toBe(1);
    expect(actions.firstElementChild?.classList.contains('projected-action')).toBe(true);
  });
});
