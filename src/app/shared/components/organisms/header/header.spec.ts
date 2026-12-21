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
