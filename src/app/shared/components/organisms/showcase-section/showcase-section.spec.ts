import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowcaseSection } from './showcase-section';

@Component({
  imports: [ShowcaseSection],
  template: `
    <app-showcase-section
      [sectionId]="sectionId()"
      [title]="title"
      [description]="description"
      [badgeLabel]="badgeLabel()"
      [eyebrow]="eyebrow()"
    >
      <div data-testid="preview">Previa</div>
    </app-showcase-section>
  `,
})
class TestHost {
  readonly sectionId = signal('demo');
  readonly badgeLabel = signal<string | null>(null);
  readonly eyebrow = signal<string | null>(null);
  title = 'Titulo da secao';
  description = 'Descricao da secao';
}

describe('ShowcaseSection', () => {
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
    expect(section.getAttribute('id')).toBe('demo');
    expect(section.getAttribute('aria-labelledby')).toBe('demo-title');
  });

  it('renders h2 with title and derived id', () => {
    const h2 = el.querySelector('h2')!;
    expect(h2.textContent?.trim()).toBe('Titulo da secao');
    expect(h2.getAttribute('id')).toBe('demo-title');
  });

  it('updates derived ids when sectionId changes', async () => {
    host.sectionId.set('outro');
    await fixture.whenStable();
    expect(el.querySelector('section')!.getAttribute('aria-labelledby')).toBe('outro-title');
    expect(el.querySelector('h2')!.getAttribute('id')).toBe('outro-title');
  });

  it('renders description', () => {
    expect(el.querySelector('p')?.textContent?.trim()).toBe('Descricao da secao');
  });

  it('omits badge when label is null or empty', async () => {
    expect(el.querySelector('app-badge')).toBeNull();
    host.badgeLabel.set('');
    await fixture.whenStable();
    expect(el.querySelector('app-badge')).toBeNull();
  });

  it('renders badge when label is provided', async () => {
    host.badgeLabel.set('Ao vivo');
    await fixture.whenStable();
    expect(el.querySelector('app-badge')?.textContent).toContain('Ao vivo');
  });

  it('projects preview content', () => {
    expect(el.querySelector('[data-testid="preview"]')?.textContent).toBe('Previa');
  });

  it('omits eyebrow when null', () => {
    expect(el.querySelector('.showcase-section__eyebrow')).toBeNull();
  });

  it('renders eyebrow with decorative dash when provided', async () => {
    host.eyebrow.set('02  /  DEMONSTRAÇÃO');
    await fixture.whenStable();
    const eyebrow = el.querySelector('.showcase-section__eyebrow')!;
    expect(eyebrow.textContent).toContain('02  /  DEMONSTRAÇÃO');
    expect(eyebrow.querySelector('.showcase-section__eyebrow-mark')?.getAttribute('aria-hidden')).toBe('true');
  });
});
