import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LegendItem } from './legend-item';

describe('LegendItem', () => {
  let fixture: ComponentFixture<LegendItem>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown>) {
    fixture = TestBed.createComponent(LegendItem);
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    el = fixture.nativeElement;
    const root = el.firstElementChild as HTMLElement;
    return {
      root,
      marker: root.querySelector('[data-marker]') as HTMLElement,
      label: root.querySelector('[data-label]') as HTMLElement,
      value: root.querySelector('[data-value]') as HTMLElement | null,
    };
  }
  const cls = (e: HTMLElement) => e.className.split(/\s+/);

  beforeEach(() => TestBed.configureTestingModule({ imports: [LegendItem] }).compileComponents());

  it('renderiza o rotulo', async () => {
    const { label } = await render({ label: 'Depositos' });
    expect(label.textContent?.trim()).toBe('Depositos');
    expect(cls(label)).toEqual(expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'text-text-muted', 'min-w-0']));
  });

  it('host usa block', async () => {
    await render({ label: 'x' });
    expect(el.className).toContain('block');
  });

  it('omite o valor quando ausente e nao usa justify-between', async () => {
    const { root, value } = await render({ label: 'x' });
    expect(value).toBeNull();
    expect(cls(root)).not.toContain('justify-between');
    expect(cls(root)).toEqual(expect.arrayContaining(['flex', 'items-center']));
  });

  it('renderiza o valor formatado com justify-between', async () => {
    const { root, value } = await render({ label: 'x', value: 'R$ 10,00' });
    expect(value!.textContent?.trim()).toBe('R$ 10,00');
    expect(cls(value!)).toEqual(
      expect.arrayContaining(['text-[12px]', 'leading-[16px]', 'font-semibold', 'text-text-main', 'tabular-nums', 'shrink-0', 'ml-[8px]']),
    );
    expect(cls(root)).toContain('justify-between');
  });

  it('marcador md: 8px, gap 5px, tom secondary por padrao, aria-hidden', async () => {
    const { root, marker } = await render({ label: 'x' });
    expect(cls(marker)).toEqual(expect.arrayContaining(['size-[8px]', 'rounded-full', 'shrink-0', 'bg-secondary']));
    expect(marker.getAttribute('aria-hidden')).toBe('true');
    expect(cls(root.querySelector('[data-label-group]') as HTMLElement)).toContain('gap-[5px]');
  });

  it('marcador sm: 7.4px, gap 6.8px', async () => {
    const { marker, root } = await render({ label: 'x', size: 'sm' });
    expect(cls(marker)).toContain('size-[7.4px]');
    expect(cls(marker)).not.toContain('size-[8px]');
    const group = root.querySelector('[data-label-group]') as HTMLElement;
    expect(cls(group)).toContain('gap-[6.8px]');
    expect(cls(group)).not.toContain('gap-[5px]');
  });

  it.each([
    ['primary', 'bg-primary'],
    ['secondary', 'bg-secondary'],
    ['accent', 'bg-accent'],
    ['dark', 'bg-surface-dark'],
  ])('tom %s -> %s sem classes conflitantes', async (tone, bg) => {
    const { marker } = await render({ label: 'x', tone });
    expect(cls(marker)).toContain(bg);
    expect(cls(marker).filter((c) => c.startsWith('bg-'))).toEqual([bg]);
  });

  it('aceita class do usuario via cx', async () => {
    const { root } = await render({ label: 'x', class: 'mt-2' });
    expect(cls(root)).toContain('mt-2');
  });
});
