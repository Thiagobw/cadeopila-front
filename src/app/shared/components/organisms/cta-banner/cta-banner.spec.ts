import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CtaBanner } from './cta-banner';

@Component({
  imports: [CtaBanner],
  template: `
    <app-cta-banner
      [title]="title"
      [description]="description()"
      [eyebrow]="eyebrow()"
      [actionLabel]="actionLabel()"
      [actionRoute]="actionRoute()"
    >
      @if (projected()) {
        <button cta-action type="button" class="projected">Outra acao</button>
      }
    </app-cta-banner>
  `,
})
class Host {
  readonly title = 'Pronto para comecar?';
  readonly description = signal<string | null>(null);
  readonly eyebrow = signal<string | null>(null);
  readonly actionLabel = signal<string | null>(null);
  readonly actionRoute = signal<string | null>(null);
  readonly projected = signal(false);
}

describe('CtaBanner', () => {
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

  const set = async (fn: (h: Host) => void) => {
    fn(fixture.componentInstance);
    await fixture.whenStable();
  };

  it('renderiza section com aria-label e titulo em h2', () => {
    const section = el.querySelector('section') as HTMLElement;
    expect(section.getAttribute('aria-label')).toBe('Pronto para comecar?');
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Pronto para comecar?');
  });

  it('omite descricao quando null e renderiza quando informada', async () => {
    expect(el.querySelector('p.cta-banner__description')).toBeNull();
    await set((h) => h.description.set('Crie sua conta'));
    expect(el.querySelector('p.cta-banner__description')?.textContent?.trim()).toBe(
      'Crie sua conta',
    );
  });

  it('omite eyebrow quando null e renderiza quando informado', async () => {
    expect(el.querySelector('.cta-banner__eyebrow')).toBeNull();
    await set((h) => h.eyebrow.set('Cadeopila'));
    expect(el.querySelector('.cta-banner__eyebrow')?.textContent?.trim()).toBe('Cadeopila');
  });

  it('renderiza link padrao com href e icone quando label e rota informados', async () => {
    await set((h) => {
      h.actionLabel.set('Criar conta');
      h.actionRoute.set('/cadastro');
    });
    const link = el.querySelector('a.cta-banner__action') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/cadastro');
    expect(link.textContent?.trim()).toBe('Criar conta');
    expect(link.querySelector('app-icon svg')).toBeTruthy();
  });

  it('usa token de foco de alto contraste sobre fundo marinho', async () => {
    await set((h) => {
      h.actionLabel.set('Criar conta');
      h.actionRoute.set('/cadastro');
    });
    const link = el.querySelector('a.cta-banner__action') as HTMLAnchorElement;
    expect(link.classList.contains('focus-visible:outline-brand-off-white')).toBe(true);
    expect(link.classList.contains('focus-visible:outline-focus')).toBe(false);
  });

  it('nao renderiza link quando falta a rota', async () => {
    await set((h) => h.actionLabel.set('Criar conta'));
    expect(el.querySelector('a.cta-banner__action')).toBeNull();
  });

  it('nao renderiza link quando falta o rotulo', async () => {
    await set((h) => h.actionRoute.set('/cadastro'));
    expect(el.querySelector('a.cta-banner__action')).toBeNull();
  });

  it('projeta conteudo com atributo cta-action', async () => {
    expect(el.querySelector('.projected')).toBeNull();
    await set((h) => h.projected.set(true));
    expect(el.querySelector('.projected')?.textContent?.trim()).toBe('Outra acao');
  });
});
