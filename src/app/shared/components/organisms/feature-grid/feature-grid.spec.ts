import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeatureGrid, FeatureGridItem } from './feature-grid';

@Component({
  imports: [FeatureGrid],
  template: `
    <app-feature-grid
      [sectionId]="'recursos'"
      [eyebrow]="eyebrow()"
      [title]="title"
      [description]="description()"
      [items]="items()"
    />
  `,
})
class TestHost {
  readonly eyebrow = signal<string | null>(null);
  readonly description = signal<string | null>(null);
  readonly items = signal<FeatureGridItem[]>([
    { icon: 'chart', title: 'Primeiro', description: 'Desc 1', index: '/ 01' },
    { icon: 'wallet', title: 'Segundo', description: 'Desc 2', index: '/ 02' },
    { icon: 'target', title: 'Terceiro', description: 'Desc 3' },
  ]);
  title = 'Titulo da grade';
}

describe('FeatureGrid', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('renders section with id and aria-labelledby', () => {
    const section = el.querySelector('section')!;
    expect(section.getAttribute('id')).toBe('recursos');
    expect(section.getAttribute('aria-labelledby')).toBe('recursos-title');
  });

  it('renders h2 with title and derived id', () => {
    const h2 = el.querySelector('h2')!;
    expect(h2.textContent?.trim()).toBe('Titulo da grade');
    expect(h2.getAttribute('id')).toBe('recursos-title');
  });

  it('omits eyebrow and description when null and renders them when provided', async () => {
    expect(el.querySelector('.feature-grid__eyebrow')).toBeNull();
    expect(el.querySelector('.feature-grid__description')).toBeNull();
    host.eyebrow.set('Recursos');
    host.description.set('Descricao da grade');
    await fixture.whenStable();
    expect(el.querySelector('.feature-grid__eyebrow')!.textContent?.trim()).toBe('Recursos');
    expect(el.querySelector('.feature-grid__description')!.textContent?.trim()).toBe(
      'Descricao da grade',
    );
  });

  it('renders a ul with one li and one card per item, in order', () => {
    const lis = el.querySelectorAll('ul > li');
    expect(lis.length).toBe(3);
    const cards = el.querySelectorAll('ul > li > app-feature-card');
    expect(cards.length).toBe(3);
    const titles = Array.from(el.querySelectorAll('h3')).map((h) => h.textContent?.trim());
    expect(titles).toEqual(['Primeiro', 'Segundo', 'Terceiro']);
  });

  it('passes title, description and index to each card', () => {
    const cards = Array.from(el.querySelectorAll('app-feature-card'));
    expect(cards[1].querySelector('h3')!.textContent?.trim()).toBe('Segundo');
    expect(cards[1].querySelector('p')!.textContent?.trim()).toBe('Desc 2');
    expect(cards[1].querySelector('.feature-card__index')!.textContent?.trim()).toBe('/ 02');
    expect(cards[2].querySelector('.feature-card__index')).toBeNull();
  });
});
