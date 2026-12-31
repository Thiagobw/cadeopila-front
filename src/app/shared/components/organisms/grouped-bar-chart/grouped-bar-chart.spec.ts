import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupedBarChart } from './grouped-bar-chart';

const NBSP = ' ';
const MINUS = '−';

const categories = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const deposits = [6919, 9206, 7756, 10601, 8927, 9977];
const outflows = [4296, 5636, 3571, 6751, 5747, 5278];
const series = [
  { label: 'Depósitos', tone: 'secondary' as const, values: deposits },
  { label: 'Saídas', tone: 'primary' as const, values: outflows },
];

@Component({
  imports: [GroupedBarChart],
  template: `<app-grouped-bar-chart title="x" label="Fluxo de caixa" [categories]="categories" [series]="series" />`,
})
class Host {
  categories = categories;
  series = series;
}

describe('GroupedBarChart', () => {
  let fixture: ComponentFixture<GroupedBarChart>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown>) {
    fixture = TestBed.createComponent(GroupedBarChart);
    const all = { label: 'Fluxo de caixa', categories, series, ...inputs };
    for (const [k, v] of Object.entries(all)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    el = fixture.nativeElement;
    return el;
  }
  const q = (sel: string) => el.querySelector(sel) as HTMLElement | null;
  const qa = (sel: string) => Array.from(el.querySelectorAll(sel)) as HTMLElement[];
  const cls = (e: HTMLElement) => e.className.split(/\s+/);
  const text = (e: HTMLElement) => e.textContent?.trim() ?? '';

  beforeEach(() => TestBed.configureTestingModule({ imports: [GroupedBarChart, Host] }).compileComponents());

  describe('Figma fixture', () => {
    beforeEach(() => render({}));

    it('renders y axis labels 0, 3 mil .. 12 mil', () => {
      const labels = qa('[data-tick-label]').map(text);
      expect(labels).toEqual(['0', `3${NBSP}mil`, `6${NBSP}mil`, `9${NBSP}mil`, `12${NBSP}mil`]);
      const axis = q('[data-y-axis]')!;
      expect(cls(axis)).toContain('w-[34px]');
      for (const l of qa('[data-tick-label]')) {
        expect(cls(l)).toEqual(
          expect.arrayContaining(['text-[11px]', 'leading-[15px]', 'text-text-muted', 'tabular-nums', 'text-right', 'pr-[7px]']),
        );
      }
    });

    it('positions ticks by percentage of the plot', () => {
      const lines = qa('[data-gridline]');
      expect(lines.map((l) => Number(l.style.bottom.replace('%', '')))).toEqual([0, 25, 50, 75, 100]);
      const labels = qa('[data-tick-label]');
      expect(labels.map((l) => Number(l.style.bottom.replace('%', '')))).toEqual([0, 25, 50, 75, 100]);
    });

    it('draws 5 grid lines: zero solid, others dashed', () => {
      const lines = qa('[data-gridline]');
      expect(lines).toHaveLength(5);
      const zero = lines.find((l) => l.getAttribute('data-tick') === '0')!;
      expect(cls(zero)).toContain('bg-border');
      expect(zero.className).not.toContain('repeating-linear-gradient');
      const dashed = lines.filter((l) => l !== zero);
      expect(dashed).toHaveLength(4);
      for (const l of dashed) {
        expect(l.className).toContain('repeating-linear-gradient');
        expect(l.className).toContain('var(--color-border)');
        expect(cls(l)).not.toContain('bg-border');
      }
      for (const l of lines) {
        expect(cls(l)).toContain('opacity-75');
        expect(cls(l)).toContain('h-[1px]');
      }
    });

    it('renders 12 bars with heights as percent of the 0-12000 domain and series colors', () => {
      const bars = qa('[data-bar]');
      expect(bars).toHaveLength(12);
      const expected = categories.flatMap((_, i) => [deposits[i], outflows[i]]);
      bars.forEach((b, i) => {
        expect(parseFloat(b.style.height)).toBeCloseTo((expected[i] / 12000) * 100, 1);
        expect(parseFloat(b.style.bottom)).toBeCloseTo(0, 5);
        expect(cls(b)).toContain(i % 2 === 0 ? 'bg-secondary' : 'bg-primary');
        expect(cls(b)).toContain('rounded-t-[3.69px]');
      });
    });

    it('renders x axis labels per category', () => {
      expect(qa('[data-category-label]').map(text)).toEqual(categories);
    });

    it('renders the legend with series tones and hides it from AT', () => {
      const items = qa('app-legend-item');
      expect(items).toHaveLength(2);
      expect(items.map((i) => text(i.querySelector('[data-label]') as HTMLElement))).toEqual(['Depósitos', 'Saídas']);
      expect(items[0].querySelector('[data-marker]')!.className).toContain('bg-secondary');
      expect(items[1].querySelector('[data-marker]')!.className).toContain('bg-primary');
      const legend = q('[data-legend]')!;
      expect(legend.getAttribute('aria-hidden')).toBe('true');
      expect(cls(legend)).toEqual(expect.arrayContaining(['flex', 'flex-wrap', 'gap-x-[14.76px]', 'gap-y-[4px]', 'mb-[8px]']));
    });

    it('wraps the table in a sr-only div instead of marking the table itself', () => {
      const table = q('table')!;
      expect(cls(table)).not.toContain('sr-only');
      expect(table.parentElement!.tagName).toBe('DIV');
      expect(cls(table.parentElement!)).toContain('sr-only');
      expect(table.querySelector('caption')).toBeTruthy();
      expect(table.querySelectorAll('thead th').length).toBeGreaterThan(0);
      expect(table.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
    });

    it('renders an sr-only table with caption, headers and formatted values', () => {
      const table = q('div.sr-only > table')!;
      expect(text(table.querySelector('caption')!)).toBe('Fluxo de caixa');
      const heads = Array.from(table.querySelectorAll('thead th'));
      expect(heads.every((h) => h.getAttribute('scope') === 'col')).toBe(true);
      expect(heads.map((h) => h.textContent?.trim())).toEqual(['Série', ...categories]);
      const rows = Array.from(table.querySelectorAll('tbody tr'));
      expect(rows).toHaveLength(2);
      const rowHead = rows[0].querySelector('th')!;
      expect(rowHead.getAttribute('scope')).toBe('row');
      expect(text(rowHead as HTMLElement)).toBe('Depósitos');
      const cells = Array.from(rows[0].querySelectorAll('td')).map((c) => c.textContent?.trim());
      expect(cells).toHaveLength(6);
      expect(cells[0]).toBe(`6,9${NBSP}mil`);
      expect(cells[3]).toBe(`10,6${NBSP}mil`);
    });

    it('keeps the visual chart out of the accessibility tree', () => {
      const chart = q('[data-chart]')!;
      expect(chart.getAttribute('aria-hidden')).toBe('true');
      expect(chart.contains(q('table'))).toBe(false);
      expect(q('table')!.closest('[aria-hidden="true"]')).toBeNull();
    });

    it('scrolls inside a wrapper with a min inline size proportional to categories', () => {
      const wrapper = q('[data-scroll]')!;
      expect(cls(wrapper)).toEqual(expect.arrayContaining(['overflow-x-auto', 'max-w-full']));
      const chart = q('[data-chart]')!;
      expect(chart.style.minInlineSize).toBe(`${34 + 6 * 48}px`);
      expect(cls(chart)).toContain('h-[172px]');
    });

    it('contains no NaN or Infinity', () => {
      expect(el.innerHTML).not.toMatch(/NaN|Infinity/);
    });

    it('sets bars as shrinkable fixed-width flex items', () => {
      const bar = qa('[data-bar-cell]')[0];
      expect(cls(bar)).toEqual(expect.arrayContaining(['flex-[0_1_16.6px]', 'min-w-0']));
      expect(cls(qa('[data-slot]')[0])).toEqual(expect.arrayContaining(['flex-1', 'min-w-0', 'justify-center', 'gap-[3.07px]']));
    });
  });

  it('neutralizes a static title on the host', async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const host = f.nativeElement.querySelector('app-grouped-bar-chart') as HTMLElement;
    expect(host.hasAttribute('title')).toBe(false);
    expect(cls(host)).toContain('block');
  });

  it('applies the user class on the root', async () => {
    await render({ class: 'mt-4' });
    expect(cls(el.firstElementChild as HTMLElement)).toContain('mt-4');
  });

  describe('empty states', () => {
    it('renders only the message for empty categories', async () => {
      await render({ categories: [] });
      const p = q('p')!;
      expect(text(p)).toBe('Sem dados para exibir');
      expect(cls(p)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'text-text-muted']));
      expect(q('[data-chart]')).toBeNull();
      expect(q('[data-legend]')).toBeNull();
      expect(q('table')).toBeNull();
    });

    it('renders only the message for empty series, with a custom message', async () => {
      await render({ series: [], emptyMessage: 'Nada aqui' });
      expect(text(q('p')!)).toBe('Nada aqui');
      expect(qa('[data-gridline]')).toHaveLength(0);
      expect(qa('app-legend-item')).toHaveLength(0);
    });
  });

  describe('edge cases', () => {
    it('renders a single series with one centered bar per category', async () => {
      await render({ series: [series[0]] });
      expect(qa('[data-bar]')).toHaveLength(6);
      for (const slot of qa('[data-slot]')) {
        expect(slot.querySelectorAll('[data-bar]')).toHaveLength(1);
        expect(cls(slot)).toContain('justify-center');
      }
      expect(qa('app-legend-item')).toHaveLength(1);
    });

    it('renders a single category', async () => {
      await render({ categories: ['Jul'], series: [{ label: 'A', tone: 'accent', values: [100] }] });
      expect(qa('[data-slot]')).toHaveLength(1);
      expect(qa('[data-category-label]').map(text)).toEqual(['Jul']);
      expect(q('[data-chart]')!.style.minInlineSize).toBe(`${34 + 48}px`);
      expect(qa('[data-tick-label]').map(text)).toEqual(['0', '25', '50', '75', '100']);
      expect(cls(q('[data-bar]')!)).toContain('bg-accent');
    });

    it('handles all zeros without NaN', async () => {
      await render({ series: [{ label: 'A', tone: 'primary', values: [0, 0, 0, 0, 0, 0] }] });
      expect(qa('[data-tick-label]').map(text)).toEqual(['0']);
      expect(qa('[data-gridline]')).toHaveLength(1);
      for (const b of qa('[data-bar]')) expect(b.style.height).toBe('0%');
      expect(el.innerHTML).not.toMatch(/NaN|Infinity/);
    });

    it('starts the axis at 0 when all values are non-negative', async () => {
      await render({});
      expect(qa('[data-tick-label]').map(text)[0]).toBe('0');
      expect(qa('[data-gridline]')[0].style.bottom).toBe('0%');
    });

    it('places the zero baseline inside the chart with negative values', async () => {
      await render({
        categories: ['A', 'B'],
        series: [{ label: 'S', tone: 'primary', values: [10000, -5000] }],
      });
      const labels = qa('[data-tick-label]').map(text);
      expect(labels).toContain('0');
      expect(labels).toContain(`${MINUS}5${NBSP}mil`);
      for (const l of labels) expect(l).not.toContain('-');
      const [pos, neg] = qa('[data-bar]');
      expect(cls(pos)).toContain('rounded-t-[3.69px]');
      expect(cls(neg)).toContain('rounded-b-[3.69px]');
      expect(cls(neg)).not.toContain('rounded-t-[3.69px]');
      const zeroPct = Number(qa('[data-gridline]').find((l) => l.getAttribute('data-tick') === '0')!.style.bottom.replace('%', ''));
      expect(zeroPct).toBeGreaterThan(0);
      expect(zeroPct).toBeLessThan(100);
      // positive grows from the baseline, negative hangs below it
      expect(parseFloat(pos.style.bottom)).toBeCloseTo(zeroPct, 2);
      expect(parseFloat(neg.style.bottom) + parseFloat(neg.style.height)).toBeCloseTo(zeroPct, 2);
    });

    it('mixes positive and negative values across series', async () => {
      await render({
        categories: ['A'],
        series: [
          { label: 'In', tone: 'secondary', values: [4000] },
          { label: 'Out', tone: 'primary', values: [-4000] },
        ],
      });
      const [a, b] = qa('[data-bar]');
      expect(cls(a)).toContain('bg-secondary');
      expect(cls(b)).toContain('bg-primary');
      expect(parseFloat(a.style.height)).toBeCloseTo(parseFloat(b.style.height), 3);
    });

    it('treats missing, NaN and Infinity values as 0', async () => {
      await render({
        categories: ['A', 'B', 'C', 'D'],
        series: [{ label: 'S', tone: 'primary', values: [NaN, Infinity, 100] }],
      });
      const bars = qa('[data-bar]');
      expect(bars).toHaveLength(4);
      expect(bars.map((b) => b.style.height)).toEqual(['0%', '0%', '100%', '0%']);
      expect(el.innerHTML).not.toMatch(/NaN|Infinity/);
      const cells = qa('tbody td').map(text);
      expect(cells).toEqual(['0', '0', '100', '0']);
    });

    it('ignores extra values beyond the categories and tolerates short arrays', async () => {
      await render({
        categories: ['A', 'B'],
        series: [
          { label: 'Long', tone: 'primary', values: [10, 20, 9999999] },
          { label: 'Short', tone: 'secondary', values: [5] },
        ],
      });
      expect(qa('[data-bar]')).toHaveLength(4);
      expect(qa('[data-tick-label]').map(text)).toEqual(['0', '5', '10', '15', '20']);
      expect(qa('tbody tr')[0].querySelectorAll('td')).toHaveLength(2);
      expect(qa('tbody tr')[1].querySelectorAll('td')).toHaveLength(2);
    });

    it('survives extreme amplitude without NaN or Infinity anywhere', async () => {
      await render({
        categories: ['A', 'B'],
        series: [{ label: 'S', tone: 'primary', values: [1e308, -1e308] }],
      });
      expect(el.innerHTML).not.toMatch(/NaN|Infinity/);
      for (const b of qa('[data-bar]')) {
        const h = parseFloat(b.style.height);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThanOrEqual(100);
      }
    });

    it('uses custom formatTick and formatValue', async () => {
      await render({
        formatTick: (v: number) => `R$ ${v}`,
        formatValue: (v: number) => `valor ${v}`,
      });
      expect(qa('[data-tick-label]').map(text)[1]).toBe('R$ 3000');
      expect(qa('tbody td').map(text)[0]).toBe('valor 6919');
    });

    it('falls back formatValue to formatTick when only formatTick is given', async () => {
      await render({ formatTick: (v: number) => `R$ ${v}` });
      expect(qa('tbody td').map(text)[0]).toBe('R$ 6919');
    });
  });
});
