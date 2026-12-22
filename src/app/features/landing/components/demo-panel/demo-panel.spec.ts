import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemoPanel } from './demo-panel';

describe('DemoPanel', () => {
  let fixture: ComponentFixture<DemoPanel>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DemoPanel] }).compileComponents();
    fixture = TestBed.createComponent(DemoPanel);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('renders the overview header and period chip', () => {
    expect(el.querySelector('h3')?.textContent?.trim()).toBe('Visão geral');
    expect(el.querySelector('.demo-panel__period')?.textContent?.trim()).toBe('Junho de 2025');
  });

  it('renders the three metrics with label and value', () => {
    const metrics = Array.from(el.querySelectorAll('.demo-panel__metric')).map((m) => [
      m.querySelector('.demo-panel__metric-label')?.textContent?.trim(),
      m.querySelector('.demo-panel__metric-value')?.textContent?.trim(),
    ]);
    expect(metrics).toEqual([
      ['Receitas', 'R$ 8.450'],
      ['Despesas', 'R$ 5.270'],
      ['Saldo do mês', 'R$ 3.180'],
    ]);
  });

  it('renders decorative series markers for each metric', () => {
    const markers = Array.from(el.querySelectorAll<HTMLImageElement>('.demo-panel__metric img'));
    expect(markers.length).toBe(3);
    markers.forEach((img) => expect(img.getAttribute('alt')).toBe(''));
  });

  it('renders the chart card title, legend, axes and months', () => {
    expect(el.querySelector('.demo-panel__chart-title')?.textContent?.trim()).toBe('Fluxo mensal');
    const legend = Array.from(el.querySelectorAll('.demo-panel__legend-item')).map((i) =>
      i.textContent?.trim(),
    );
    expect(legend).toEqual(['Receitas', 'Despesas']);
    const yLabels = Array.from(el.querySelectorAll('.demo-panel__y-label')).map((i) =>
      i.textContent?.trim(),
    );
    expect(yLabels).toEqual(['R$ 9 mil', 'R$ 6 mil', 'R$ 3 mil', 'R$ 0']);
    const xLabels = Array.from(el.querySelectorAll('.demo-panel__x-label')).map((i) =>
      i.textContent?.trim(),
    );
    expect(xLabels).toEqual(['Mar', 'Abr', 'Mai', 'Jun']);
  });

  it('exposes the chart as an image with an accessible summary', () => {
    const chart = el.querySelector('[role="img"]')!;
    expect(chart).not.toBeNull();
    const label = chart.getAttribute('aria-label') ?? '';
    expect(label).toContain('Fluxo mensal');
    expect(label).toContain('receitas');
    expect(label).toContain('despesas');
    expect(label).toContain('Junho');
    expect(chart.querySelector('img')?.getAttribute('src')).toBe('/images/landing/demo-chart.svg');
    expect(chart.querySelector('img')?.getAttribute('alt')).toBe('');
  });
});
