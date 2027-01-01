import { ComponentFixture, TestBed } from '@angular/core/testing';

import { type ChartTone } from '../../../utils/chart-tone';
import { ShareRow } from './share-row';

describe('ShareRow', () => {
  let fixture: ComponentFixture<ShareRow>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown>) {
    fixture = TestBed.createComponent(ShareRow);
    fixture.componentRef.setInput('label', 'Moradia');
    fixture.componentRef.setInput('value', 'R$ 10,00');
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    el = fixture.nativeElement;
    return query();
  }
  function query() {
    return {
      marker: el.querySelector('[data-marker]') as HTMLElement,
      label: el.querySelector('[data-label]') as HTMLElement,
      value: el.querySelector('[data-value]') as HTMLElement,
      percent: el.querySelector('[data-percent]') as HTMLElement,
      track: el.querySelector('[data-track]') as HTMLElement,
      fill: el.querySelector('[data-fill]') as HTMLElement,
    };
  }
  const cls = (e: HTMLElement) => e.className.split(/\s+/);
  const text = (e: HTMLElement) => e.textContent?.trim() ?? '';

  beforeEach(() => TestBed.configureTestingModule({ imports: [ShareRow] }).compileComponents());

  it('renderiza rotulo, valor e percentual', async () => {
    const { label, value, percent } = await render({ label: 'Moradia', value: 'R$ 1.234,56', percent: 66.12 });
    expect(text(label)).toBe('Moradia');
    expect(text(value)).toBe('R$ 1.234,56');
    expect(text(percent)).toBe('66,12%');
    expect(cls(label)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'text-text-main']));
    expect(cls(value)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'font-semibold', 'text-text-main', 'whitespace-nowrap']));
    expect(cls(percent)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'text-text-muted']));
  });

  it('tom padrao e secondary', async () => {
    const { marker, fill } = await render({ percent: 10 });
    expect(cls(marker)).toContain('bg-secondary');
    expect(cls(fill)).toContain('bg-secondary');
  });

  it.each([
    ['primary', 'bg-primary'],
    ['secondary', 'bg-secondary'],
    ['accent', 'bg-accent'],
    ['dark', 'bg-surface-dark'],
  ] as [ChartTone, string][])('tom %s aplica %s no ponto e no preenchimento', async (tone, bg) => {
    const { marker, fill } = await render({ tone, percent: 40 });
    expect(cls(marker)).toContain(bg);
    expect(cls(fill)).toContain(bg);
  });

  it('ponto: 8px, redondo, shrink-0, aria-hidden', async () => {
    const { marker } = await render({});
    expect(cls(marker)).toEqual(expect.arrayContaining(['size-[8px]', 'shrink-0', 'rounded-full']));
    expect(marker.getAttribute('aria-hidden')).toBe('true');
  });

  it('trilho aria-hidden, sem role e sem overflow-hidden; geometria do Figma', async () => {
    const { track, fill } = await render({ percent: 50 });
    expect(track.getAttribute('aria-hidden')).toBe('true');
    expect(track.hasAttribute('role')).toBe(false);
    expect(track.hasAttribute('tabindex')).toBe(false);
    expect(cls(track)).toEqual(
      expect.arrayContaining(['mt-[6px]', 'h-[5px]', 'w-full', 'rounded-[3px]', 'bg-neutral-trilho']),
    );
    expect(cls(track)).not.toContain('overflow-hidden');
    expect(cls(fill)).toEqual(expect.arrayContaining(['h-full', 'rounded-[3px]']));
  });

  it.each([
    [-10, '0%'],
    [0, '0%'],
    [52.9, '52.9%'],
    [100, '100%'],
    [150, '100%'],
    [NaN, '0%'],
    [Infinity, '0%'],
    [-Infinity, '0%'],
    [null, '0%'],
  ] as [number | null, string][])('largura do preenchimento para %s e %s', async (percent, width) => {
    const { fill } = await render({ percent });
    expect(fill.style.width).toBe(width);
  });

  it('largura padrao (sem percent) e 0', async () => {
    const { fill } = await render({});
    expect(fill.style.width).toBe('0%');
  });

  it.each([
    [66.12, '66,12%'],
    [0, '0,00%'],
    [150, '150,00%'],
  ] as [number, string][])('texto do percentual para %s e %s (nao clampado)', async (percent, expected) => {
    const { percent: p } = await render({ percent });
    expect(text(p)).toBe(expected);
  });

  it.each([[null], [NaN], [Infinity], [-Infinity]] as [number | null][])(
    'percentual %s mostra em-dash e largura 0',
    async (percent) => {
      const { percent: p, fill } = await render({ percent });
      expect(text(p)).toHaveLength(1);
      expect(text(p).charCodeAt(0)).toBe(0x2014);
      expect(fill.style.width).toBe('0%');
    },
  );

  it('rotulo longo quebra com wrap-anywhere e nao usa truncate', async () => {
    const { label } = await render({ label: 'Categoria'.repeat(30) });
    expect(cls(label)).toContain('wrap-anywhere');
    expect(cls(label)).not.toContain('truncate');
  });

  it('valor e percentual usam tabular-nums; percentual w-[46px] text-right', async () => {
    const { value, percent } = await render({ percent: 5 });
    expect(cls(value)).toContain('tabular-nums');
    expect(cls(percent)).toEqual(expect.arrayContaining(['tabular-nums', 'w-[46px]', 'text-right']));
  });

  it('layout das linhas superiores', async () => {
    const { marker, value } = await render({});
    const group = marker.parentElement as HTMLElement;
    const top = group.parentElement as HTMLElement;
    const right = value.parentElement as HTMLElement;
    expect(cls(top)).toEqual(expect.arrayContaining(['flex', 'items-center', 'justify-between']));
    expect(cls(group)).toEqual(expect.arrayContaining(['flex', 'min-w-0', 'items-center', 'gap-[7px]']));
    expect(cls(right)).toEqual(expect.arrayContaining(['flex', 'shrink-0', 'items-center', 'gap-[10px]']));
  });

  it('host: block, w-full, min-w-0 e sem largura fixa', async () => {
    await render({});
    expect(cls(el)).toEqual(expect.arrayContaining(['block', 'w-full', 'min-w-0']));
    expect(el.className).not.toContain('w-[436px]');
    expect(cls(el).filter((c) => /^w-\[/.test(c))).toEqual([]);
    expect(el.querySelector('[class*="w-[436px]"]')).toBeNull();
  });

  it('atualiza o DOM dinamicamente', async () => {
    const q = await render({ tone: 'primary', percent: 20 });
    fixture.componentRef.setInput('tone', 'accent');
    fixture.componentRef.setInput('percent', 75.5);
    fixture.componentRef.setInput('label', 'Lazer');
    fixture.componentRef.setInput('value', 'R$ 99,00');
    fixture.detectChanges();
    const n = query();
    expect(n.marker).toBe(q.marker);
    expect(cls(n.marker)).toContain('bg-accent');
    expect(cls(n.marker)).not.toContain('bg-primary');
    expect(cls(n.fill)).toContain('bg-accent');
    expect(n.fill.style.width).toBe('75.5%');
    expect(text(n.percent)).toBe('75,50%');
    expect(text(n.label)).toBe('Lazer');
    expect(text(n.value)).toBe('R$ 99,00');
    fixture.componentRef.setInput('percent', NaN);
    fixture.detectChanges();
    expect(query().fill.style.width).toBe('0%');
    expect(text(query().percent).charCodeAt(0)).toBe(0x2014);
  });
});
