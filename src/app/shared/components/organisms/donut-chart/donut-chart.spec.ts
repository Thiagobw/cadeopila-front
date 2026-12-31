import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DonutChart, type DonutChartItem } from './donut-chart';

const NBSP = ' ';

const base: DonutChartItem[] = [
  { label: 'Essencial', value: 3492, tone: 'dark' },
  { label: 'Dívidas e imprevistos', value: 746, tone: 'accent' },
  { label: 'Estilo de vida', value: 592, tone: 'secondary' },
  { label: 'Saúde financeira', value: 450, tone: 'primary' },
];
const basePercents = ['66,1%', '14,1%', '11,2%', '8,5%'];

@Component({
  imports: [DonutChart],
  template: `<app-donut-chart title="x" label="Distribuição das despesas" [items]="items" />`,
})
class Host {
  items = base;
}

describe('DonutChart', () => {
  let fixture: ComponentFixture<DonutChart>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown> = {}) {
    fixture = TestBed.createComponent(DonutChart);
    const all = { label: 'Distribuição das despesas', items: base, ...inputs };
    for (const [k, v] of Object.entries(all)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    el = fixture.nativeElement;
    return el;
  }
  const q = (sel: string) => el.querySelector(sel) as HTMLElement | null;
  const qa = (sel: string) => Array.from(el.querySelectorAll(sel)) as HTMLElement[];
  const cls = (e: Element) => (e.getAttribute('class') ?? '').split(/\s+/);
  const text = (e: HTMLElement | null) => e?.textContent?.trim() ?? '';
  const slices = () => qa('circle[data-slice]');
  const dash = (c: Element) => (c.getAttribute('stroke-dasharray') ?? '').split(' ').map(Number);
  const len = (c: Element) => dash(c)[0];
  const off = (c: Element) => Number(c.getAttribute('stroke-dashoffset'));
  const legendPercents = () => qa('app-legend-item [data-value]').map(text);
  const tablePercents = () => qa('tbody tr').map((r) => text(r.querySelectorAll('td')[1] as HTMLElement));

  function expectClean() {
    const html = el.innerHTML;
    expect(html).not.toMatch(/NaN/);
    expect(html).not.toMatch(/Infinity/);
    expect(html).not.toMatch(/(^|[\s"'>(,])-0(?![.\d\w-])/);
  }

  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [DonutChart, Host] }).compileComponents(),
  );

  describe('Figma fixture', () => {
    beforeEach(() => render({ centerLabel: 'Total gasto', centerValue: `R$${NBSP}5.280,00` }));

    it('renders svg with viewBox, aria-hidden and no role', () => {
      const svg = q('svg')!;
      expect(svg.getAttribute('viewBox')).toBe('0 0 156.82 156.82');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.hasAttribute('role')).toBe(false);
    });

    it('renders a neutral track circle with ring geometry', () => {
      const t = q('circle[data-track]')!;
      expect(t.getAttribute('cx')).toBe('78.41');
      expect(t.getAttribute('cy')).toBe('78.41');
      expect(t.getAttribute('r')).toBe('67.43');
      expect(t.getAttribute('stroke-width')).toBe('21.95');
      expect(t.getAttribute('fill')).toBe('none');
      expect(cls(t)).toContain('stroke-disabled');
    });

    it('renders 4 slices in order with literal stroke tone classes', () => {
      const s = slices();
      expect(s.length).toBe(4);
      expect(s.map((c) => cls(c).find((x) => x.startsWith('stroke-') && x !== 'stroke-width'))).toEqual([
        'stroke-surface-dark',
        'stroke-accent',
        'stroke-secondary',
        'stroke-primary',
      ]);
    });

    it('slices start at top, clockwise, butt cap, pathLength 100', () => {
      for (const c of slices()) {
        expect(c.getAttribute('transform')).toBe('rotate(-90 78.41 78.41)');
        expect(c.getAttribute('fill')).toBe('none');
        expect(c.getAttribute('stroke-linecap')).toBe('butt');
        expect(c.getAttribute('pathLength')).toBe('100');
        expect(c.getAttribute('r')).toBe('67.43');
        expect(c.getAttribute('stroke-width')).toBe('21.95');
      }
    });

    it('dasharray is proportional to the shares and offsets accumulate', () => {
      const shares = [3492, 746, 592, 450].map((v) => (v / 5280) * 100);
      const s = slices();
      let acc = 0;
      s.forEach((c, i) => {
        expect(len(c)).toBeCloseTo(shares[i], 3);
        expect(off(c)).toBeCloseTo(-acc, 3);
        acc += shares[i];
      });
      expect(off(s[0])).toBe(0);
      expect(Object.is(off(s[0]), -0)).toBe(false);
    });

    it('renders legend items with size sm, label, percent and tone', () => {
      const items = qa('app-legend-item');
      expect(items.length).toBe(4);
      expect(items.map((i) => text(i.querySelector('[data-label]')))).toEqual(base.map((b) => b.label));
      expect(legendPercents()).toEqual(basePercents);
      expect(items.map((i) => cls(i.querySelector('[data-marker]') as HTMLElement).find((c) => c.startsWith('bg-')))).toEqual([
        'bg-surface-dark',
        'bg-accent',
        'bg-secondary',
        'bg-primary',
      ]);
      for (const i of items) expect(cls(i.querySelector('[data-marker]') as HTMLElement)).toContain('size-[7.4px]');
    });

    it('renders center label and value', () => {
      expect(text(q('[data-center-label]'))).toBe('Total gasto');
      expect(text(q('[data-center-value]'))).toBe(`R$${NBSP}5.280,00`);
      expect(cls(q('[data-center-value]')!)).toContain('tabular-nums');
      expect(cls(q('[data-center-label]')!)).toContain('text-text-muted');
      expect(cls(q('[data-center-value]')!)).toContain('text-text-main');
    });

    it('marks visual parts aria-hidden', () => {
      expect(q('[data-center]')!.getAttribute('aria-hidden')).toBe('true');
      expect(q('[data-legend]')!.getAttribute('aria-hidden')).toBe('true');
      expect(q('svg')!.getAttribute('aria-hidden')).toBe('true');
    });

    it('composition avoids horizontal overflow', () => {
      const root = q('[data-root]')!;
      expect(cls(root)).toEqual(expect.arrayContaining(['flex', 'flex-wrap', 'items-center']));
      expect(cls(q('[data-ring]')!)).toContain('shrink-0');
    });

    it('legend is flexible: base 140px, grows up to 166.04px, never a fixed width', () => {
      const c = cls(q('[data-legend]')!);
      expect(c).toEqual(expect.arrayContaining(['flex-[1_1_140px]', 'max-w-[166.04px]', 'min-w-0']));
      expect(c).not.toContain('w-[166.04px]');
    });

    it('has no NaN/Infinity/-0', () => expectClean());
  });

  describe('sr-only table', () => {
    beforeEach(() => render({ centerLabel: 'Total gasto', centerValue: `R$${NBSP}5.280,00` }));

    it('wraps the table in a sr-only div instead of marking the table itself', () => {
      const table = q('table')!;
      expect(cls(table)).not.toContain('sr-only');
      expect(table.parentElement!.tagName).toBe('DIV');
      expect(cls(table.parentElement!)).toContain('sr-only');
      expect(table.querySelector('caption')).toBeTruthy();
      expect(table.querySelectorAll('thead th').length).toBeGreaterThan(0);
      expect(table.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
    });

    it('has caption, column headers and one row per item', () => {
      const table = q('div.sr-only > table')!;
      expect(text(q('caption'))).toBe('Distribuição das despesas');
      const heads = qa('thead th');
      expect(heads.map(text)).toEqual(['Categoria', 'Valor', 'Percentual']);
      for (const h of heads) expect(h.getAttribute('scope')).toBe('col');
      const rows = qa('tbody tr');
      expect(rows.length).toBe(4);
      const th = rows[0].querySelector('th')!;
      expect(th.getAttribute('scope')).toBe('row');
      expect(text(th)).toBe('Essencial');
      expect(text(rows[0].querySelectorAll('td')[0] as HTMLElement)).toBe('3.492');
    });

    it('percentages match the legend', () => {
      expect(tablePercents()).toEqual(legendPercents());
    });

    it('renders a tfoot with the central total when label and value exist', () => {
      const foot = q('tfoot')!;
      expect(text(foot.querySelector('th'))).toBe('Total gasto');
      expect(text(foot.querySelector('td'))).toBe(`R$${NBSP}5.280,00`);
    });
  });

  describe('center', () => {
    it('derives value from formatValue when centerValue is absent', async () => {
      await render({ centerLabel: 'Total gasto', formatValue: (v: number) => `R$ ${v}` });
      expect(text(q('[data-center-value]'))).toBe('R$ 5280');
    });

    it('default formatter has no currency prefix', async () => {
      await render({ centerLabel: 'Total gasto' });
      expect(text(q('[data-center-value]'))).toBe('5.280');
      expect(el.textContent).not.toContain('R$');
    });

    it('shows nothing when no label and zero total', async () => {
      await render({ items: [{ label: 'a', value: 0, tone: 'primary' }] });
      expect(q('[data-center-value]')).toBeNull();
      expect(q('[data-center-label]')).toBeNull();
      expect(q('tfoot')).toBeNull();
      expectClean();
    });

    it('shows only the label when value is unavailable', async () => {
      await render({ items: [{ label: 'a', value: 0, tone: 'primary' }], centerLabel: 'Total' });
      expect(text(q('[data-center-label]'))).toBe('Total');
      expect(q('[data-center-value]')).toBeNull();
      expect(q('tfoot')).toBeNull();
    });

    it('shrinks the font for long totals and never truncates', async () => {
      await render({ centerValue: `R$${NBSP}5.280,00` });
      expect(cls(q('[data-center-value]')!)).toEqual(expect.arrayContaining(['text-[16px]', 'leading-[21px]', 'whitespace-nowrap']));
      await render({ centerValue: `R$${NBSP}1.234.567,89` });
      const v = q('[data-center-value]')!;
      expect(cls(v)).toContain('text-[12px]');
      expect(cls(v)).toContain('whitespace-nowrap');
      expect(cls(v)).not.toContain('truncate');
      expect(cls(v)).not.toContain('overflow-hidden');
    });

    it('uses the smallest size with safe wrapping for absurd totals', async () => {
      await render({ centerValue: 'R$ ' + '9'.repeat(37) });
      const v = q('[data-center-value]')!;
      expect(cls(v)).toEqual(expect.arrayContaining(['text-[10px]', 'leading-[14px]', 'break-all']));
      expect(cls(v)).not.toContain('whitespace-nowrap');
      expect(cls(v)).not.toContain('truncate');
      expect(cls(v)).not.toContain('overflow-hidden');
      expect(cls(q('[data-center]')!)).not.toContain('overflow-hidden');
      expect(cls(q('[data-center-block]')!)).toContain('max-w-[96px]');
    });

    it.each([
      [11, 'text-[16px]'],
      [12, 'text-[14px]'],
      [13, 'text-[14px]'],
      [14, 'text-[12px]'],
      [16, 'text-[12px]'],
    ])('center value with %i chars uses %s', async (n, size) => {
      await render({ centerValue: '9'.repeat(n) });
      const v = q('[data-center-value]')!;
      expect(cls(v)).toContain(size);
      expect(cls(v)).toContain('whitespace-nowrap');
      expect(cls(v)).not.toContain('break-all');
    });

    it('center value with 17 chars uses 10px with break-all', async () => {
      await render({ centerValue: '9'.repeat(17) });
      const v = q('[data-center-value]')!;
      expect(cls(v)).toContain('text-[10px]');
      expect(cls(v)).toContain('break-all');
      expect(cls(v)).not.toContain('whitespace-nowrap');
    });

    it('sizes realistic BRL totals by code points', async () => {
      await render({ centerValue: `R$${NBSP}123.456,78` });
      expect(cls(q('[data-center-value]')!)).toContain('text-[14px]');
      await render({ centerValue: `R$${NBSP}1.234.567,89` });
      expect(cls(q('[data-center-value]')!)).toContain('text-[12px]');
    });

    it('shows only the value when there is no center label', async () => {
      await render({ centerValue: `R$${NBSP}10,00` });
      expect(q('[data-center-label]')).toBeNull();
      expect(text(q('[data-center-value]'))).toBe(`R$${NBSP}10,00`);
      expect(text(q('[data-center-block]'))).toBe(`R$${NBSP}10,00`);
      const foot = q('tfoot')!;
      expect(text(foot.querySelector('th'))).toBe('Total');
      expect(text(foot.querySelector('td'))).toBe(`R$${NBSP}10,00`);
    });

    it('derives the value without center label and announces it in tfoot', async () => {
      await render({ formatValue: (v: number) => `R$ ${v}` });
      expect(text(q('[data-center-value]'))).toBe('R$ 5280');
      const foot = q('tfoot')!;
      expect(text(foot.querySelector('th'))).toBe('Total');
      expect(text(foot.querySelector('td'))).toBe('R$ 5280');
    });

    it('tfoot uses the center label when present', async () => {
      await render({ centerLabel: 'Total gasto', centerValue: 'R$ 1' });
      expect(text(q('tfoot th'))).toBe('Total gasto');
    });
  });

  describe('custom formatters', () => {
    it('applies formatValue and formatPercentValue', async () => {
      await render({
        formatValue: (v: number) => `R$ ${v}`,
        formatPercentValue: (p: number) => `${Math.round(p)}%`,
      });
      expect(legendPercents()).toEqual(['66%', '14%', '11%', '9%']);
      expect(qa('tbody tr')[0].querySelectorAll('td')[0].textContent).toBe('R$ 3492');
      expect(tablePercents()).toEqual(legendPercents());
    });
  });

  describe('userClass', () => {
    it('applies class to the data root', async () => {
      await render({ class: 'foo' });
      expect(cls(q('[data-root]')!)).toContain('foo');
    });

    it('applies class to the empty state element', async () => {
      await render({ items: [], class: 'foo' });
      expect(cls(q('p')!)).toContain('foo');
    });
  });

  describe('empty state a11y', () => {
    it('is a region named by the chart label and keeps the message', async () => {
      await render({ items: [] });
      const r = q('[role="region"]')!;
      expect(r.getAttribute('aria-label')).toBe('Distribuição das despesas');
      expect(text(r)).toBe('Sem dados para exibir');
    });
  });

  describe('dynamic items', () => {
    it('updates slices, legend and table when items change', async () => {
      await render();
      expect(slices().length).toBe(4);
      fixture.componentRef.setInput('items', [
        { label: 'x', value: 1, tone: 'primary' },
        { label: 'y', value: 3, tone: 'accent' },
      ]);
      await fixture.whenStable();
      expect(slices().length).toBe(2);
      expect(len(slices()[0])).toBeCloseTo(25, 3);
      expect(len(slices()[1])).toBeCloseTo(75, 3);
      expect(legendPercents()).toEqual(['25,0%', '75,0%']);
      expect(tablePercents()).toEqual(['25,0%', '75,0%']);
      expect(qa('tbody th').map(text)).toEqual(['x', 'y']);
    });
  });

  describe('host', () => {
    it('removes static title', async () => {
      const f = TestBed.createComponent(Host);
      await f.whenStable();
      const host = f.nativeElement.querySelector('app-donut-chart') as HTMLElement;
      expect(host.hasAttribute('title')).toBe(false);
      expect(cls(host)).toContain('block');
    });
  });

  describe('edge cases', () => {
    it('empty list renders only the empty message', async () => {
      await render({ items: [] });
      expect(q('svg')).toBeNull();
      expect(q('app-legend-item')).toBeNull();
      expect(text(q('p'))).toBe('Sem dados para exibir');
      await render({ items: [], emptyMessage: 'Nada' });
      expect(text(q('p'))).toBe('Nada');
      expectClean();
    });

    it('single slice is a closed ring without gap', async () => {
      await render({ items: [{ label: 'a', value: 10, tone: 'primary' }], gap: 5 });
      const s = slices();
      expect(s.length).toBe(1);
      expect(len(s[0])).toBe(100);
      expect(off(s[0])).toBe(0);
      expect(legendPercents()).toEqual(['100,0%']);
      expectClean();
    });

    it('all zeros shows only the track and 0 percent', async () => {
      await render({
        items: [
          { label: 'a', value: 0, tone: 'primary' },
          { label: 'b', value: 0, tone: 'accent' },
        ],
      });
      expect(slices().length).toBe(0);
      expect(q('circle[data-track]')).not.toBeNull();
      expect(legendPercents()).toEqual(['0,0%', '0,0%']);
      expect(tablePercents()).toEqual(['0,0%', '0,0%']);
      expectClean();
    });

    it('zero-valued items keep a legend row but draw no slice', async () => {
      await render({
        items: [
          { label: 'a', value: 5, tone: 'primary' },
          { label: 'b', value: 0, tone: 'accent' },
          { label: 'c', value: 5, tone: 'secondary' },
        ],
      });
      expect(slices().length).toBe(2);
      expect(qa('app-legend-item').length).toBe(3);
      expect(legendPercents()).toEqual(['50,0%', '0,0%', '50,0%']);
      expect(off(slices()[1])).toBeCloseTo(-50, 3);
      expectClean();
    });

    it('treats NaN, negative and +/-Infinity as zero', async () => {
      await render({
        items: [
          { label: 'nan', value: NaN, tone: 'primary' },
          { label: 'neg', value: -5, tone: 'accent' },
          { label: 'inf', value: Infinity, tone: 'secondary' },
          { label: 'ninf', value: -Infinity, tone: 'dark' },
          { label: 'ok', value: 7, tone: 'primary' },
        ],
      });
      expect(slices().length).toBe(1);
      expect(legendPercents()).toEqual(['0,0%', '0,0%', '0,0%', '0,0%', '100,0%']);
      expect(qa('app-legend-item').length).toBe(5);
      expectClean();
    });

    it('only invalid values behave like all zeros', async () => {
      await render({
        items: [
          { label: 'a', value: NaN, tone: 'primary' },
          { label: 'b', value: -1, tone: 'accent' },
          { label: 'c', value: Infinity, tone: 'dark' },
        ],
        centerLabel: 'Total',
      });
      expect(slices().length).toBe(0);
      expect(legendPercents()).toEqual(['0,0%', '0,0%', '0,0%']);
      expectClean();
    });

    it('handles 1e308', async () => {
      await render({ items: [{ label: 'a', value: 1e308, tone: 'primary' }] });
      expect(slices().length).toBe(1);
      expect(len(slices()[0])).toBe(100);
      expectClean();
    });

    it.each([[1e308], [Number.MAX_VALUE]])('handles two %s values as 50/50', async (v) => {
      await render({
        items: [
          { label: 'a', value: v, tone: 'primary' },
          { label: 'b', value: v, tone: 'accent' },
        ],
        centerLabel: 'Total',
      });
      expect(legendPercents()).toEqual(['50,0%', '50,0%']);
      expect(len(slices()[0])).toBeCloseTo(50, 3);
      expect(off(slices()[1])).toBeCloseTo(-50, 3);
      expectClean();
    });

    it('handles [MAX_VALUE, MAX_VALUE, 1]', async () => {
      await render({
        items: [
          { label: 'a', value: Number.MAX_VALUE, tone: 'primary' },
          { label: 'b', value: Number.MAX_VALUE, tone: 'accent' },
          { label: 'c', value: 1, tone: 'dark' },
        ],
      });
      expect(legendPercents()).toEqual(['50,0%', '50,0%', '0,0%']);
      expectClean();
    });

    it.each([[5e-324], [1e-301]])('treats %s as zero', async (v) => {
      await render({ items: [{ label: 'a', value: v, tone: 'primary' }], centerLabel: 'T' });
      expect(slices().length).toBe(0);
      expect(legendPercents()).toEqual(['0,0%']);
      expectClean();
    });

    it('tiny slice with gap never gets negative length', async () => {
      await render({
        items: [
          { label: 'a', value: 1000000, tone: 'primary' },
          { label: 'b', value: 1, tone: 'accent' },
          { label: 'c', value: 1000000, tone: 'dark' },
        ],
        gap: 2,
      });
      const s = slices();
      expect(s.length).toBe(3);
      for (const c of s) expect(len(c)).toBeGreaterThanOrEqual(0);
      expect(len(s[1])).toBe(0);
      // fatia a = 1e6/2000001 * 100 = 49,999975%; menos gap 2 = 47,999975, arredondado a 4 casas = 48.
      expect(len(s[0])).toBeCloseTo(48, 3);
      expectClean();
    });

    it('applies gap when there are several slices', async () => {
      await render({ gap: 1 });
      expect(len(slices()[0])).toBeCloseTo((3492 / 5280) * 100 - 1, 3);
    });

    it('negative or invalid gap behaves as zero', async () => {
      await render({ gap: -3 });
      expect(len(slices()[0])).toBeCloseTo((3492 / 5280) * 100, 3);
      await render({ gap: NaN });
      expect(len(slices()[0])).toBeCloseTo((3492 / 5280) * 100, 3);
    });
  });
});
