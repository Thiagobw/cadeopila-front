import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaqItem } from './faq-item';

@Component({
  imports: [FaqItem],
  template: `
    <app-faq-item
      [itemId]="'faq-1'"
      [question]="question"
      [answer]="answer"
      [(expanded)]="expanded"
    />
  `,
})
class TestHost {
  readonly expanded = signal(false);
  question = 'Como funciona?';
  answer = 'Funciona assim.';
}

describe('FaqItem', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  const button = () => el.querySelector('button')!;
  const panel = () => el.querySelector('[role="region"]') as HTMLElement;
  const iconPath = () => el.querySelector('app-icon path')!.getAttribute('d');

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('renders the question inside a button within an h3', () => {
    const btn = el.querySelector('h3 > button')!;
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.textContent?.trim()).toBe('Como funciona?');
  });

  it('derives ids from itemId', () => {
    expect(button().getAttribute('id')).toBe('faq-1--button');
    expect(panel().getAttribute('id')).toBe('faq-1--panel');
  });

  it('links button and panel through aria-controls and aria-labelledby', () => {
    expect(button().getAttribute('aria-controls')).toBe(panel().getAttribute('id'));
    expect(panel().getAttribute('aria-labelledby')).toBe(button().getAttribute('id'));
  });

  it('is collapsed by default', () => {
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(panel().hidden).toBe(true);
  });

  it('expands on click and collapses on a second click', async () => {
    button().click();
    await fixture.whenStable();
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(panel().hidden).toBe(false);
    expect(panel().querySelector('p')!.textContent?.trim()).toBe('Funciona assim.');
    button().click();
    await fixture.whenStable();
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(panel().hidden).toBe(true);
  });

  it('starts expanded when the model is initially true and propagates changes', async () => {
    host.expanded.set(true);
    await fixture.whenStable();
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(panel().hidden).toBe(false);
    button().click();
    await fixture.whenStable();
    expect(host.expanded()).toBe(false);
  });

  it('swaps the icon between plus (closed) and minus (open)', async () => {
    const closedPath = iconPath();
    expect(closedPath).toBe('M3 8h10M8 3v10');
    button().click();
    await fixture.whenStable();
    expect(iconPath()).toBe('M3 8h10');
    expect(el.querySelector('.faq-item__indicator')!.classList.contains('bg-neutral-trilho')).toBe(true);
  });

  it('keeps the icon decorative (aria-hidden)', () => {
    expect(el.querySelector('app-icon svg')!.getAttribute('aria-hidden')).toBe('true');
  });
});
