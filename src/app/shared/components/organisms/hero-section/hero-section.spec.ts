import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeroSection } from './hero-section';

@Component({
  imports: [HeroSection],
  template: `
    <app-hero-section
      [title]="title"
      [subtitle]="subtitle"
      [imageSrc]="imageSrc"
      [imageAlt]="imageAlt()"
      [eyebrow]="eyebrow()"
    >
      <a hero-actions class="projected-action" href="#start">Comecar</a>
    </app-hero-section>
  `,
})
class Host {
  readonly title = 'Titulo do hero';
  readonly subtitle = 'Subtitulo do hero';
  readonly imageSrc = '/img/hero.jpg';
  readonly imageAlt = signal('');
  readonly eyebrow = signal<string | null>(null);
}

describe('HeroSection', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('renderiza section com aria-label do titulo e h1', () => {
    const section = el.querySelector('section') as HTMLElement;
    expect(section).toBeTruthy();
    expect(section.getAttribute('aria-label')).toBe('Titulo do hero');
    const h1 = section.querySelector('h1') as HTMLElement;
    expect(h1.textContent?.trim()).toBe('Titulo do hero');
  });

  it('renderiza o subtitulo em paragrafo', () => {
    const p = el.querySelector('p.hero-section__subtitle');
    expect(p?.textContent?.trim()).toBe('Subtitulo do hero');
  });

  it('omite o eyebrow quando null', () => {
    expect(el.querySelector('.hero-section__eyebrow')).toBeNull();
  });

  it('renderiza o eyebrow quando informado', async () => {
    fixture.componentInstance.eyebrow.set('Chamada');
    await fixture.whenStable();
    const p = el.querySelector('p.hero-section__eyebrow');
    expect(p?.textContent?.trim()).toBe('Chamada');
  });

  it('renderiza imagem com src e alt vazio (decorativa)', () => {
    const img = el.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('/img/hero.jpg');
    expect(img.getAttribute('alt')).toBe('');
  });

  it('usa o alt informado', async () => {
    fixture.componentInstance.imageAlt.set('Foto de equipe');
    await fixture.whenStable();
    expect((el.querySelector('img') as HTMLImageElement).getAttribute('alt')).toBe('Foto de equipe');
  });

  it('projeta o slot hero-actions', () => {
    const action = el.querySelector('.hero-section__actions .projected-action');
    expect(action?.textContent?.trim()).toBe('Comecar');
  });
});
