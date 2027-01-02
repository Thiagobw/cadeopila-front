import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReductionSlider } from './reduction-slider';

describe('ReductionSlider', () => {
  let fixture: ComponentFixture<ReductionSlider>;
  let cmp: ReductionSlider;
  let el: HTMLElement;

  const input = () => el.querySelector('input') as HTMLInputElement;
  const label = () => el.querySelector('label') as HTMLLabelElement;
  const text = (n: Element) => (n.textContent ?? '').replace(/\s+/g, ' ').trim();

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function drag(raw: string): Promise<void> {
    input().value = raw;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ReductionSlider] }).compileComponents();
    fixture = TestBed.createComponent(ReductionSlider);
    cmp = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  it('usa OnPush e host block min-w-0', () => {
    const def = (ReductionSlider as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp;
    expect(def.onPush).toBe(true);
    expect(el.classList.contains('block')).toBe(true);
    expect(el.classList.contains('min-w-0')).toBe(true);
  });

  it('input nativo range 0..100 passo 1 com valor inicial 10', () => {
    expect(input().type).toBe('range');
    expect(input().getAttribute('min')).toBe('0');
    expect(input().getAttribute('max')).toBe('100');
    expect(input().getAttribute('step')).toBe('1');
    expect(input().value).toBe('10');
  });

  it('rotulo "Redução de 10%" semibold com tabular-nums', () => {
    expect(text(label())).toBe('Redução de 10%');
    for (const c of ['text-[12px]', 'leading-[17px]', 'font-semibold', 'text-text-main', 'tabular-nums']) {
      expect(label().classList.contains(c)).toBe(true);
    }
  });

  it('rotulo esta associado ao input (for === id)', () => {
    expect(input().id).not.toBe('');
    expect(label().htmlFor).toBe(input().id);
    expect(input().labels?.[0]).toBe(label());
  });

  it('aria-valuetext reflete o percentual', () => {
    expect(input().getAttribute('aria-valuetext')).toBe('10%');
  });

  it('mover o input atualiza rotulo, aria-valuetext e o model', async () => {
    const emitted: number[] = [];
    cmp.value.subscribe((v) => emitted.push(v));
    await drag('42');
    expect(cmp.value()).toBe(42);
    expect(emitted).toEqual([42]);
    expect(text(label())).toBe('Redução de 42%');
    expect(input().getAttribute('aria-valuetext')).toBe('42%');
  });

  it('aceita o valor de fora (two-way) e atualiza o input', async () => {
    fixture.componentRef.setInput('value', 75);
    await settle();
    expect(input().value).toBe('75');
    expect(text(label())).toBe('Redução de 75%');
  });

  it('limita valores fora da faixa a 0..100', async () => {
    await drag('150');
    expect(cmp.value()).toBe(100);
    await drag('-5');
    expect(cmp.value()).toBe(0);
  });

  it('ignora NaN', async () => {
    const before = cmp.value();
    const ev = { target: { value: 'abc' } } as unknown as Event;
    (cmp as unknown as { onInput(e: Event): void }).onInput(ev);
    await settle();
    expect(cmp.value()).toBe(before);
    expect(text(label())).toBe('Redução de 10%');
  });

  it('propriedade --slider-value reflete o valor (0..100, sem unidade)', async () => {
    expect(input().style.getPropertyValue('--slider-value')).toBe('10');
    await drag('64');
    expect(input().style.getPropertyValue('--slider-value')).toBe('64');
    await drag('0');
    expect(input().style.getPropertyValue('--slider-value')).toBe('0');
  });

  it('input tem cursor-pointer, focus ring e area vertical minima de 24px', () => {
    const cls = input().classList;
    expect(cls.contains('cursor-pointer')).toBe(true);
    expect(cls.contains('focus-visible:outline-2')).toBe(true);
    expect(cls.contains('focus-visible:outline-focus')).toBe(true);
    expect(cls.contains('min-h-[24px]')).toBe(true);
    expect(cls.contains('w-full')).toBe(true);
    expect(cls.contains('appearance-none')).toBe(true);
  });

  it('duas instancias tem ids unicos', async () => {
    const other = TestBed.createComponent(ReductionSlider);
    other.detectChanges();
    const otherInput = (other.nativeElement as HTMLElement).querySelector('input')!;
    expect(otherInput.id).not.toBe(input().id);
  });

  it('sem hex nem overflow-hidden no HTML renderizado', () => {
    expect(el.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(el.innerHTML).not.toContain('overflow-hidden');
  });
});
