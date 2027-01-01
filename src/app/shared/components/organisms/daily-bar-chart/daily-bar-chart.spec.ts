import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyBarChart, DailyBarDatum } from './daily-bar-chart';

function month(n: number, value: (day: number) => number = (d) => d * 10): DailyBarDatum[] {
  return Array.from({ length: n }, (_, i) => ({ day: i + 1, value: value(i + 1) }));
}

describe('DailyBarChart', () => {
  let fixture: ComponentFixture<DailyBarChart>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown>) {
    fixture = TestBed.createComponent(DailyBarChart);
    const all = { label: 'Saídas por dia', days: month(31), ...inputs };
    for (const [k, v] of Object.entries(all)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    el = fixture.nativeElement;
    return el;
  }
  const q = (sel: string) => el.querySelector(sel) as HTMLElement | null;
  const qa = (sel: string) => Array.from(el.querySelectorAll(sel)) as HTMLElement[];
  const cls = (e: Element) => (e.getAttribute('class') ?? '').split(/\s+/);
  const group = (day: number) => q(`[data-day="${day}"]`)!;
  const bar = (day: number) => group(day).querySelector('[data-bar]') as SVGElement;
  // Path contract: M x,base V y+r A r r 0 0 1 x+r,y H x+w-r A r r 0 0 1 x+w,y+r V base Z (19 numbers).
  const geo = (day: number) => {
    const d = bar(day).getAttribute('d')!;
    expect(d).not.toMatch(/NaN|Infinity/);
    const n = d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
    expect(n.length).toBe(19);
    return {
      d,
      x0: n[0], base: n[1], vTo: n[2], r: n[3], arcX: n[8], top: n[9],
      hTo: n[10], xEnd: n[16], yEnd: n[17], vBase: n[18],
    };
  };
  const height = (day: number) => geo(day).base - geo(day).top;
  const x = (day: number) => geo(day).x0;
  const width = (day: number) => geo(day).xEnd - geo(day).x0;

  beforeEach(() => TestBed.configureTestingModule({ imports: [DailyBarChart] }).compileComponents());

  describe('svg container', () => {
    beforeEach(() => render({}));

    it('uses the Figma viewBox, role group and accessible name', () => {
      const svg = q('[data-chart]')!;
      expect(svg.getAttribute('viewBox')).toBe('0 0 856 115');
      expect(svg.getAttribute('role')).toBe('group');
      expect(svg.getAttribute('aria-label')).toBe('Saídas por dia');
      expect(cls(svg)).toEqual(expect.arrayContaining(['block', 'h-auto', 'w-full', 'overflow-visible']));
      expect(svg.hasAttribute('width')).toBe(false);
      expect(svg.hasAttribute('height')).toBe(false);
    });

    it('has host layout classes', () => {
      expect(cls(el)).toEqual(expect.arrayContaining(['block', 'w-full', 'min-w-0']));
    });

    it('renders 5 aria-hidden gridlines at the Figma offsets', () => {
      const lines = qa('[data-gridline]');
      expect(lines.map((l) => Number(l.getAttribute('y')))).toEqual([0, 24.5, 49, 73.5, 98]);
      for (const l of lines) {
        expect(l.getAttribute('height')).toBe('1');
        expect(l.getAttribute('width')).toBe('856');
        expect(l.getAttribute('x')).toBe('0');
        expect(cls(l)).toEqual(expect.arrayContaining(['fill-secondary', 'opacity-[.18]']));
        expect(l.closest('[aria-hidden="true"]')).not.toBeNull();
      }
    });
  });

  describe('empty state', () => {
    it('renders the message and no svg when days is empty', async () => {
      await render({ days: [], emptyMessage: 'Sem saídas' });
      const p = q('[data-empty]')!;
      expect(p.textContent?.trim()).toBe('Sem saídas');
      expect(cls(p)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'text-text-muted']));
      expect(q('svg')).toBeNull();
    });

    it('renders nothing when days is empty and emptyMessage is null', async () => {
      await render({ days: [] });
      expect(q('[data-empty]')).toBeNull();
      expect(q('svg')).toBeNull();
      expect(el.children.length).toBe(0);
    });
  });

  describe('scale', () => {
    it('full bar (h=98) on day 1 of 31 has the exact path geometry', async () => {
      await render({ days: month(31, (d) => 32 - d) });
      expect(bar(1).getAttribute('d')).toBe(
        'M 5.806,98 V 4 A 4 4 0 0 1 9.806,0 H 17.806 A 4 4 0 0 1 21.806,4 V 98 Z',
      );
      const g = geo(1);
      expect(g.top).toBe(0);
      expect(g.base).toBe(98);
      expect(g.vTo).toBe(4);
      expect(g.r).toBe(4);
      expect(g.xEnd).toBeCloseTo(21.806, 3);
      expect(g.vBase).toBe(98);
    });

    it('minimum bar (h=2.32) has top 95.68, r=2.32, base 98 and no NaN', async () => {
      await render({ days: [{ day: 1, value: 1_000_000 }, { day: 2, value: 1 }] });
      const g = geo(2);
      expect(g.top).toBeCloseTo(95.68, 3);
      expect(g.r).toBeCloseTo(2.32, 3);
      expect(g.base).toBe(98);
      expect(g.vTo).toBeCloseTo(98, 3);
      expect(g.vBase).toBe(98);
    });

    it('peak touches y=0 and half of the peak tops at y=49', async () => {
      await render({ days: [{ day: 1, value: 1000 }, { day: 2, value: 500 }, { day: 3, value: 250 }] });
      expect(geo(1).top).toBe(0);
      expect(geo(2).top).toBeCloseTo(49, 3);
      expect(geo(3).top).toBeCloseTo(73.5, 3);
    });

    it('scales other values proportionally to the max', async () => {
      await render({ days: [
        { day: 1, value: 1000 },
        { day: 2, value: 500 },
        { day: 3, value: 250 },
      ] });
      expect(height(1)).toBe(98);
      expect(height(2)).toBeCloseTo(49, 2);
      expect(height(3)).toBeCloseTo(24.5, 2);
      expect(cls(bar(2))).not.toContain('opacity-[.38]');
    });

    it('applies the 2.32 minimum to tiny positive values at full opacity', async () => {
      await render({ days: [{ day: 1, value: 1_000_000 }, { day: 2, value: 1 }] });
      expect(height(2)).toBeCloseTo(2.32, 3);
      expect(cls(bar(2))).not.toContain('opacity-[.38]');
    });

    it('all zero => every bar minimum, dimmed, no NaN', async () => {
      await render({ days: month(31, () => 0) });
      for (let d = 1; d <= 31; d++) {
        expect(height(d)).toBeCloseTo(2.32, 3);
        expect(cls(bar(d))).toContain('opacity-[.38]');
      }
      for (const b of qa('[data-bar]')) expect(b.getAttribute('d')).not.toMatch(/NaN|Infinity/);
    });

    it('negative, NaN and infinite values are treated as minimum without NaN', async () => {
      await render({ days: [
        { day: 1, value: 100 },
        { day: 2, value: -50 },
        { day: 3, value: NaN },
        { day: 4, value: Infinity },
        { day: 5, value: -Infinity },
      ] });
      expect(height(1)).toBe(98);
      for (const d of [2, 3, 4, 5]) {
        expect(height(d)).toBeCloseTo(2.32, 3);
        expect(cls(bar(d))).toContain('opacity-[.38]');
      }
      for (const b of qa('[data-bar]')) expect(b.getAttribute('d')).not.toMatch(/NaN|Infinity/);
    });

    it('draws a flat base with rounded top (r = min(4, h))', async () => {
      await render({ days: [{ day: 1, value: 100 }, { day: 2, value: 1 }] });
      expect(bar(1).getAttribute('d')!.match(/A 4 4 0 0 1/g)!.length).toBe(2);
      expect(bar(2).getAttribute('d')!.match(/A 2.32 2.32 0 0 1/g)!.length).toBe(2);
      expect(bar(1).getAttribute('d')).toMatch(/^M [\d.]+,98 V /);
      expect(bar(1).getAttribute('d')).toMatch(/ V 98 Z$/);
    });

    it('many days: radius shrinks to w/2 and the horizontal segment never goes backwards', async () => {
      await render({ days: month(200, () => 100) });
      for (const d of [1, 100, 200]) {
        const g = geo(d);
        expect(g.r).toBeCloseTo(1.241, 3);
        expect(g.hTo).toBeGreaterThanOrEqual(g.arcX);
        expect(g.xEnd - g.x0).toBeCloseTo(2.482, 3);
      }
    });
  });

  describe('colors', () => {
    it('default bars use fill-secondary, including day 31', async () => {
      await render({});
      for (const d of [1, 15, 31]) {
        expect(cls(bar(d))).toContain('fill-secondary');
        expect(cls(bar(d))).not.toContain('fill-primary');
      }
    });

    it('only highlightDay and selectedDay use fill-primary', async () => {
      await render({ highlightDay: 5, selectedDay: 12 });
      const primary = qa('[data-bar]').filter((b) => cls(b).includes('fill-primary'));
      expect(primary.map((b) => b.closest('[data-day]')!.getAttribute('data-day'))).toEqual(['5', '12']);
    });

    it('reflects dynamic highlightDay', async () => {
      await render({ highlightDay: 5 });
      fixture.componentRef.setInput('highlightDay', 7);
      await fixture.whenStable();
      expect(cls(bar(5))).toContain('fill-secondary');
      expect(cls(bar(7))).toContain('fill-primary');
    });
  });

  describe('layout per month length', () => {
    it.each([28, 30, 31])('%i days: no overlap and last slot inside 856', async (n) => {
      await render({ days: month(n) });
      const pitch = 856 / n;
      for (let d = 1; d < n; d++) {
        expect(x(d) + width(d)).toBeLessThanOrEqual(x(d + 1));
      }
      expect(x(n) + width(n)).toBeLessThanOrEqual(856);
      expect(x(1)).toBeGreaterThanOrEqual(0);
      expect(width(1)).toBe(16);
      expect(x(1)).toBeCloseTo((pitch - 16) / 2, 3);
      expect(geo(1).hTo).toBeGreaterThanOrEqual(geo(1).arcX);
    });

    it('31 days: first bar x is 5.806', async () => {
      await render({ days: month(31) });
      expect(x(1)).toBeCloseTo(5.806, 3);
    });

    it('narrows bars when 16px does not fit (n > 53)', async () => {
      await render({ days: month(60) });
      expect(width(1)).toBeLessThan(16);
      expect(width(1)).toBeCloseTo((856 / 60) * 0.58, 2);
      expect(x(60) + width(60)).toBeLessThanOrEqual(856);
    });
  });

  describe('axis labels', () => {
    it('renders 1,5,10,15,20,25,31 for a 31-day month', async () => {
      await render({ days: month(31) });
      const labels = qa('[data-axis-label]');
      expect(labels.map((l) => l.textContent?.trim())).toEqual(['1', '5', '10', '15', '20', '25', '31']);
      for (const l of labels) {
        expect(l.getAttribute('text-anchor')).toBe('middle');
        expect(l.getAttribute('y')).toBe('113');
        expect(cls(l)).toEqual(expect.arrayContaining(['fill-text-muted', 'text-[10px]']));
        expect(l.getAttribute('aria-hidden')).toBe('true');
      }
    });

    it('omits 31 when the month has 30 or 28 days', async () => {
      await render({ days: month(30) });
      expect(qa('[data-axis-label]').map((l) => l.textContent?.trim())).not.toContain('31');
      await render({ days: month(28) });
      expect(qa('[data-axis-label]').map((l) => l.textContent?.trim())).toEqual(['1', '5', '10', '15', '20', '25']);
    });

    it('centers the label on the bar', async () => {
      await render({ days: month(31) });
      const l = qa('[data-axis-label]')[0];
      expect(Number(l.getAttribute('x'))).toBeCloseTo(x(1) + width(1) / 2, 2);
    });
  });

  describe('interaction', () => {
    it('each day is a focusable button with hit area, bar and title', async () => {
      await render({ days: month(31) });
      expect(qa('[data-day]').length).toBe(31);
      const g = group(3);
      expect(g.getAttribute('role')).toBe('button');
      expect(g.getAttribute('tabindex')).toBe('0');
      expect(cls(g)).toEqual(
        expect.arrayContaining(['cursor-pointer', 'focus-visible:outline-2', 'focus-visible:outline-focus']),
      );
      const hit = g.querySelector('[data-hit]')!;
      expect(hit.getAttribute('height')).toBe('98');
      expect(hit.getAttribute('y')).toBe('0');
      expect(hit.getAttribute('fill')).toBe('transparent');
      expect(Number(hit.getAttribute('width'))).toBeCloseTo(856 / 31, 3);
      expect(Number(hit.getAttribute('x'))).toBeCloseTo((2 * 856) / 31, 3);
      expect(g.querySelector('title')).not.toBeNull();
    });

    it('aria-label and title carry the full text with valueLabel', async () => {
      await render({ days: [{ day: 3, value: 10, label: 'Dia 3 de março', valueLabel: 'R$ 10,00' }] });
      expect(group(3).getAttribute('aria-label')).toBe('Dia 3 de março: R$ 10,00');
      expect(group(3).querySelector('title')!.textContent).toBe('Dia 3 de março: R$ 10,00');
    });

    it('falls back to "Dia NN" and the numeric value', async () => {
      await render({ days: [{ day: 3, value: 10 }, { day: 4, value: NaN }] });
      expect(group(3).getAttribute('aria-label')).toBe('Dia 3: 10');
      expect(group(3).querySelector('title')!.textContent).toBe('Dia 3: 10');
      expect(group(4).getAttribute('aria-label')).toBe('Dia 4: —');
    });

    it('click selects, second click toggles back to null', async () => {
      await render({});
      group(5).dispatchEvent(new Event('click'));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBe(5);
      expect(group(5).getAttribute('aria-pressed')).toBe('true');
      expect(group(6).getAttribute('aria-pressed')).toBe('false');
      expect(cls(bar(5))).toContain('fill-primary');
      group(5).dispatchEvent(new Event('click'));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBeNull();
      expect(group(5).getAttribute('aria-pressed')).toBe('false');
    });

    it('selecting another day moves the selection', async () => {
      await render({ selectedDay: 5 });
      group(8).dispatchEvent(new Event('click'));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBe(8);
    });

    it('Enter selects and prevents default', async () => {
      await render({});
      const ev = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true });
      group(9).dispatchEvent(ev);
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBe(9);
      expect(ev.defaultPrevented).toBe(true);
    });

    it('Space selects, toggles and prevents default scroll', async () => {
      await render({});
      const ev = new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true });
      group(10).dispatchEvent(ev);
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBe(10);
      expect(ev.defaultPrevented).toBe(true);
      group(10).dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true }));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBeNull();
    });

    it('ignores auto-repeat of Enter and Space (no toggle)', async () => {
      await render({});
      group(9).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true, bubbles: true }));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBeNull();
      group(9).dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: true, cancelable: true, bubbles: true }));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBeNull();
      group(9).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: false, cancelable: true, bubbles: true }));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBe(9);
      group(9).dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: false, cancelable: true, bubbles: true }));
      await fixture.whenStable();
      expect(fixture.componentInstance.selectedDay()).toBeNull();
    });

    it('Space with repeat still prevents default scroll', async () => {
      await render({});
      const ev = new KeyboardEvent('keydown', { key: ' ', repeat: true, cancelable: true, bubbles: true });
      group(10).dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(true);
    });

    it('reflects dynamic selectedDay and days', async () => {
      await render({ days: month(28) });
      fixture.componentRef.setInput('selectedDay', 3);
      await fixture.whenStable();
      expect(group(3).getAttribute('aria-pressed')).toBe('true');
      fixture.componentRef.setInput('days', month(30));
      await fixture.whenStable();
      expect(qa('[data-day]').length).toBe(30);
    });
  });

  describe('ids', () => {
    it('renders no id attribute, even with two instances', async () => {
      await render({});
      const second = TestBed.createComponent(DailyBarChart);
      second.componentRef.setInput('label', 'Outro');
      second.componentRef.setInput('days', month(31));
      await second.whenStable();
      expect(el.querySelectorAll('[id]').length).toBe(0);
      expect((second.nativeElement as HTMLElement).querySelectorAll('[id]').length).toBe(0);
      expect(el.innerHTML).not.toMatch(/\sid=/);
    });
  });
});
