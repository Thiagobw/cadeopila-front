import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconName } from '../../atoms/icon/icon';
import { FeatureCard } from './feature-card';

@Component({
  imports: [FeatureCard],
  template: `
    <app-feature-card
      [icon]="icon()"
      [title]="title"
      [description]="description"
      [index]="index()"
    />
  `,
})
class TestHost {
  readonly icon = signal<IconName>('chart');
  readonly index = signal<string | null>(null);
  title = 'Titulo do recurso';
  description = 'Descricao do recurso';
}

describe('FeatureCard', () => {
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

  it('renders title in h3', () => {
    expect(el.querySelector('h3')!.textContent?.trim()).toBe('Titulo do recurso');
  });

  it('renders description in p', () => {
    expect(el.querySelector('p')!.textContent?.trim()).toBe('Descricao do recurso');
  });

  it('omits index when null and renders it when provided', async () => {
    expect(el.querySelector('.feature-card__index')).toBeNull();
    host.index.set('/ 01');
    await fixture.whenStable();
    expect(el.querySelector('.feature-card__index')!.textContent?.trim()).toBe('/ 01');
  });

  it('renders the icon svg with the right name', async () => {
    const icon = el.querySelector('app-icon')!;
    expect(icon.querySelector('svg')).toBeTruthy();
    const chartPath = icon.querySelector('path')!.getAttribute('d');
    host.icon.set('wallet');
    await fixture.whenStable();
    const walletPath = el.querySelector('app-icon path')!.getAttribute('d');
    expect(walletPath).toBeTruthy();
    expect(walletPath).not.toBe(chartPath);
  });

  it('keeps the icon decorative (aria-hidden)', () => {
    const svg = el.querySelector('app-icon svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('aria-label')).toBeNull();
  });
});
