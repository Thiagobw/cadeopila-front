import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaqSection, FaqSectionItem } from './faq-section';

@Component({
  imports: [FaqSection],
  template: `
    <app-faq-section
      [sectionId]="'faq'"
      [title]="title"
      [description]="description()"
      [eyebrow]="eyebrow()"
      [items]="items()"
    />
  `,
})
class TestHost {
  readonly description = signal<string | null>(null);
  readonly eyebrow = signal<string | null>(null);
  readonly items = signal<FaqSectionItem[]>([
    { question: 'Pergunta 1', answer: 'Resposta 1', expanded: true },
    { question: 'Pergunta 2', answer: 'Resposta 2' },
    { question: 'Pergunta 3', answer: 'Resposta 3' },
  ]);
  title = 'Perguntas frequentes';
}

describe('FaqSection', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  const buttons = () => Array.from(el.querySelectorAll('button'));
  const expandedStates = () => buttons().map((b) => b.getAttribute('aria-expanded'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('renders section with id and aria-labelledby', () => {
    const section = el.querySelector('section')!;
    expect(section.getAttribute('id')).toBe('faq');
    expect(section.getAttribute('aria-labelledby')).toBe('faq-title');
  });

  it('renders h2 with title and derived id', () => {
    const h2 = el.querySelector('h2')!;
    expect(h2.textContent?.trim()).toBe('Perguntas frequentes');
    expect(h2.getAttribute('id')).toBe('faq-title');
  });

  it('omits description when null and renders it when provided', async () => {
    expect(el.querySelector('.faq-section__description')).toBeNull();
    host.description.set('Descricao da secao');
    await fixture.whenStable();
    expect(el.querySelector('.faq-section__description')!.textContent?.trim()).toBe(
      'Descricao da secao',
    );
  });

  it('renders a ul with one li and one app-faq-item per item, in order', () => {
    expect(el.querySelectorAll('ul > li').length).toBe(3);
    expect(el.querySelectorAll('ul > li > app-faq-item').length).toBe(3);
    const questions = buttons().map((b) => b.textContent?.trim());
    expect(questions).toEqual(['Pergunta 1', 'Pergunta 2', 'Pergunta 3']);
  });

  it('derives unique item ids from sectionId and index', () => {
    const ids = buttons().map((b) => b.getAttribute('id'));
    expect(ids).toEqual(['faq-item-0--button', 'faq-item-1--button', 'faq-item-2--button']);
    expect(new Set(ids).size).toBe(3);
  });

  it('starts only the item flagged expanded as open', () => {
    expect(expandedStates()).toEqual(['true', 'false', 'false']);
  });

  it('toggles items independently', async () => {
    buttons()[2].click();
    await fixture.whenStable();
    expect(expandedStates()).toEqual(['true', 'false', 'true']);
    buttons()[0].click();
    await fixture.whenStable();
    expect(expandedStates()).toEqual(['false', 'false', 'true']);
  });

  it('omits eyebrow when null', () => {
    expect(el.querySelector('.faq-section__eyebrow')).toBeNull();
  });

  it('renders eyebrow when provided', async () => {
    host.eyebrow.set('04  /  FAQ');
    await fixture.whenStable();
    expect(el.querySelector('.faq-section__eyebrow')!.textContent?.trim()).toBe('04  /  FAQ');
  });
});
