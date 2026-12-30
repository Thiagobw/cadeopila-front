import { TestBed } from '@angular/core/testing';

import { TrendDelta } from './trend-delta';

describe('TrendDelta', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [TrendDelta] }).compileComponents());

  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(TrendDelta);
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      el,
      root: el.firstElementChild as HTMLElement,
      value: el.querySelector('[data-value]') as HTMLElement,
      label: el.querySelector('[data-label]') as HTMLElement | null,
      sr: el.querySelector('.sr-only') as HTMLElement,
      path: el.querySelector('svg path') as SVGPathElement,
    };
  }
  const cls = (e: Element) => e.className.toString().split(/\s+/);

  it('renderiza valor e layout base', async () => {
    const { root, value } = await render({ value: '12,1%', direction: 'up' });
    expect(value.textContent).toContain('12,1%');
    expect(cls(root)).toEqual(expect.arrayContaining(['inline-flex', 'items-center', 'gap-[5px]']));
    expect(cls(value)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'font-semibold', 'tabular-nums']));
  });

  it('up usa icone trend-up e texto sr-only "Aumento de "', async () => {
    const { sr, el, path } = await render({ value: '12,1%', direction: 'up' });
    expect(sr.textContent).toBe('Aumento de ');
    expect(path.getAttribute('d')).toBe('M0.922 7.841L3.69 5.073L5.535 6.918L9.224 3.229M9.224 5.996V3.229H6.457');
    expect(el.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('svg')!.getAttribute('width')).toBe('11');
  });

  it('down usa icone trend-down e texto sr-only "Reducao de "', async () => {
    const { sr, path } = await render({ value: '3%', direction: 'down' });
    expect(sr.textContent).toBe('Redução de ');
    expect(path.getAttribute('d')).toBe('M0.922 3.229L3.69 5.996L5.535 4.151L9.224 7.841M9.224 5.073V7.841H6.457');
  });

  it('tom positive (padrao) -> text-secondary sem text-negative', async () => {
    const { value } = await render({ value: '1%', direction: 'up' });
    expect(cls(value)).toContain('text-secondary');
    expect(cls(value)).not.toContain('text-negative');
  });

  it('tom negative -> text-negative sem text-secondary', async () => {
    const { value } = await render({ value: '1%', direction: 'up', tone: 'negative' });
    expect(cls(value)).toContain('text-negative');
    expect(cls(value)).not.toContain('text-secondary');
  });

  it('direcao independe do tom (queda positiva)', async () => {
    const { sr } = await render({ value: '1%', direction: 'down', tone: 'positive' });
    expect(sr.textContent).toBe('Redução de ');
  });

  it('omite label quando ausente', async () => {
    const { label } = await render({ value: '1%', direction: 'up' });
    expect(label).toBeNull();
  });

  it('renderiza label muted nowrap', async () => {
    const { label } = await render({ value: '1%', direction: 'up', label: 'vs. mês anterior' });
    expect(label!.textContent?.trim()).toBe('vs. mês anterior');
    expect(cls(label!)).toEqual(
      expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'text-text-muted', 'whitespace-nowrap']),
    );
  });

  it('aplica class do usuario', async () => {
    const { root } = await render({ value: '1%', direction: 'up', class: 'mt-1' });
    expect(cls(root)).toContain('mt-1');
  });
});
