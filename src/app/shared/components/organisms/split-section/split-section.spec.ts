import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitSection } from './split-section';

@Component({
  imports: [SplitSection],
  template: `
    <app-split-section
      [sectionId]="sectionId()"
      [eyebrow]="eyebrow()"
      [title]="title"
      [description]="description"
      [reverse]="reverse()"
    >
      <div split-media data-testid="media">Midia</div>
    </app-split-section>
  `,
})
class TestHost {
  readonly sectionId = signal('meta');
  readonly eyebrow = signal<string | null>(null);
  readonly reverse = signal(false);
  title = 'Titulo da secao';
  description = 'Descricao da secao';
}

describe('SplitSection', () => {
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
    expect(section.getAttribute('id')).toBe('meta');
    expect(section.getAttribute('aria-labelledby')).toBe('meta-title');
  });

  it('renders h2 with title and derived id', () => {
    const h2 = el.querySelector('h2')!;
    expect(h2.textContent?.trim()).toBe('Titulo da secao');
    expect(h2.getAttribute('id')).toBe('meta-title');
  });

  it('omits eyebrow when null and renders it when provided', async () => {
    expect(el.querySelectorAll('p').length).toBe(1);
    host.eyebrow.set('Meta de economia');
    await fixture.whenStable();
    const ps = el.querySelectorAll('p');
    expect(ps.length).toBe(2);
    expect(ps[0].textContent?.trim()).toBe('Meta de economia');
  });

  it('renders description', () => {
    const ps = el.querySelectorAll('p');
    expect(ps[ps.length - 1].textContent?.trim()).toBe('Descricao da secao');
  });

  it('projects media into the media slot', () => {
    const media = el.querySelector('[data-testid="media"]')!;
    expect(media).toBeTruthy();
    expect(media.closest('.split-section__media')).toBeTruthy();
  });

  it('keeps text before media in DOM order', () => {
    const text = el.querySelector('.split-section__text')!;
    const media = el.querySelector('.split-section__media')!;
    expect(text.compareDocumentPosition(media) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('does not reverse layout by default and reverses when reverse is true', async () => {
    const layout = el.querySelector('.split-section__layout')!;
    expect(layout.classList.contains('split-section__layout--reverse')).toBe(false);
    host.reverse.set(true);
    await fixture.whenStable();
    expect(layout.classList.contains('split-section__layout--reverse')).toBe(true);
  });

  it('does not rely on Tailwind lg:flex-row utilities for direction', () => {
    const layout = el.querySelector('.split-section__layout')!;
    expect(layout.className).not.toContain('lg:flex-row');
  });
});
