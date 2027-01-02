import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { RankedCategory } from '../../expense-analysis.models';
import { SimulateReductionModal } from './simulate-reduction-modal';

const NBSP = String.fromCharCode(0xa0);

// Mesmo formato do ranking da pagina (top-5 revisaveis do mock); soma 128070.
const MOCK_ITEMS: readonly RankedCategory[] = [
  { name: 'Empréstimo', groupId: 'debts', amountCents: 42000 },
  { name: 'Reparos', groupId: 'debts', amountCents: 32600 },
  { name: 'Presentes', groupId: 'lifestyle', amountCents: 23900 },
  { name: 'Academia', groupId: 'lifestyle', amountCents: 14900 },
  { name: 'Restaurantes', groupId: 'lifestyle', amountCents: 14670 },
];

@Component({
  selector: 'app-test-host',
  imports: [SimulateReductionModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-simulate-reduction-modal [currentResultCents]="current()" [items]="items()" />`,
})
class TestHost {
  readonly current = signal(470000);
  readonly items = signal<readonly RankedCategory[]>(MOCK_ITEMS);
}

describe('SimulateReductionModal', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let el: HTMLElement;

  const dialog = () => el.querySelector('dialog') as HTMLDialogElement;
  const text = (n: Element) => (n.textContent ?? '').replace(/[ \t\r\n]+/g, ' ').trim();
  const rows = () =>
    Array.from(el.querySelectorAll('dl > div')).map((r) => [
      text(r.querySelector('dt')!),
      text(r.querySelector('dd')!),
    ]);
  const select = () => el.querySelector('select') as HTMLSelectElement;
  const range = () => el.querySelector('input[type="range"]') as HTMLInputElement;
  const brl = (s: string) => `R$${NBSP}${s}`;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }
  async function setPercent(p: number): Promise<void> {
    range().value = String(p);
    range().dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  }
  async function pick(value: string): Promise<void> {
    select().value = value;
    select().dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  it('renderiza app-modal com titulo "Simular redução de gastos" em h2 e dialog aberto', () => {
    expect(el.querySelector('app-modal')).not.toBeNull();
    expect(text(el.querySelector('h2')!)).toBe('Simular redução de gastos');
    expect(dialog().open).toBe(true);
  });

  it('usa OnPush e host block min-w-0', () => {
    const hostEl = el.querySelector('app-simulate-reduction-modal') as HTMLElement;
    const def = (SimulateReductionModal as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp;
    expect(def.onPush).toBe(true);
    expect(hostEl.classList.contains('block')).toBe(true);
    expect(hostEl.classList.contains('min-w-0')).toBe(true);
  });

  it('descricao literal 13/19 text-muted, em coluna com gap de 14px', () => {
    const p = Array.from(el.querySelectorAll('[data-body] > div > p'))[0] as HTMLElement;
    expect(text(p)).toBe('Veja como uma redução hipotética mudaria o resultado deste mês.');
    for (const c of ['text-[13px]', 'leading-[19px]', 'text-text-muted']) {
      expect(p.classList.contains(c)).toBe(true);
    }
    const container = p.parentElement as HTMLElement;
    expect(container.classList.contains('flex-col')).toBe(true);
    expect(container.classList.contains('gap-[14px]')).toBe(true);
  });

  it('divisor de 1px na cor text-main, decorativo', () => {
    const divider = el.querySelector('[data-body] > div > div[aria-hidden="true"]') as HTMLElement;
    expect(divider).not.toBeNull();
    for (const c of ['h-px', 'w-full', 'bg-text-main']) {
      expect(divider.classList.contains(c)).toBe(true);
    }
  });

  it('rotulo "Gastos selecionados" associado ao select', () => {
    const label = el.querySelector('label[for]') as HTMLLabelElement;
    expect(text(label)).toBe('Gastos selecionados');
    expect(label.htmlFor).toBe(select().id);
    expect(select().id).not.toBe('');
    expect(select().labels?.[0]).toBe(label);
  });

  it('opcoes: "Todos os itens da lista" + uma por item do ranking', () => {
    const opts = Array.from(select().options).map((o) => [o.value, text(o)]);
    expect(opts).toEqual([
      ['all', 'Todos os itens da lista'],
      ['Empréstimo', 'Empréstimo'],
      ['Reparos', 'Reparos'],
      ['Presentes', 'Presentes'],
      ['Academia', 'Academia'],
      ['Restaurantes', 'Restaurantes'],
    ]);
  });

  it('padrao: "all" selecionado e slider em 10', () => {
    expect(select().value).toBe('all');
    expect(range().value).toBe('10');
    expect(text(el.querySelector('label[for="' + range().id + '"]')!)).toBe('Redução de 10%');
  });

  it('linhas iniciais para os numeros do mock (base 128070)', () => {
    expect(rows()).toEqual([
      ['Resultado atual', brl('4.700,00')],
      ['Economia simulada', brl('128,07')],
      ['Resultado simulado', brl('4.828,07')],
    ]);
  });

  it('0%: economia zero e resultado simulado igual ao atual', async () => {
    await setPercent(0);
    expect(rows()).toEqual([
      ['Resultado atual', brl('4.700,00')],
      ['Economia simulada', brl('0,00')],
      ['Resultado simulado', brl('4.700,00')],
    ]);
  });

  it('100%: economia igual a base', async () => {
    await setPercent(100);
    expect(rows()).toEqual([
      ['Resultado atual', brl('4.700,00')],
      ['Economia simulada', brl('1.280,70')],
      ['Resultado simulado', brl('5.980,70')],
    ]);
  });

  it('arredondamento: 999 centavos a 10% = 99,9 -> 100 centavos (R$ 1,00)', async () => {
    host.items.set([{ name: 'X', groupId: 'debts', amountCents: 999 }]);
    await settle();
    expect(rows()[1]).toEqual(['Economia simulada', brl('1,00')]);
  });

  it('arredondamento: .5 sobe (Math.round) - 5 centavos a 10% = 0,5 -> 1 centavo', async () => {
    host.items.set([{ name: 'X', groupId: 'debts', amountCents: 5 }]);
    await settle();
    expect(rows()[1]).toEqual(['Economia simulada', brl('0,01')]);
  });

  it('selecionar um item recalcula base, economia e resultado simulado', async () => {
    await pick('Empréstimo');
    expect(rows()).toEqual([
      ['Resultado atual', brl('4.700,00')],
      ['Economia simulada', brl('42,00')],
      ['Resultado simulado', brl('4.742,00')],
    ]);
    await setPercent(50);
    expect(rows()[1]).toEqual(['Economia simulada', brl('210,00')]);
  });

  it('voltar para "Todos os itens da lista" restaura a base total', async () => {
    await pick('Reparos');
    expect(rows()[1]).toEqual(['Economia simulada', brl('32,60')]);
    await pick('all');
    expect(rows()[1]).toEqual(['Economia simulada', brl('128,07')]);
  });

  it('lista vazia: base 0, sem NaN, economia R$ 0,00', async () => {
    host.items.set([]);
    await settle();
    expect(rows()).toEqual([
      ['Resultado atual', brl('4.700,00')],
      ['Economia simulada', brl('0,00')],
      ['Resultado simulado', brl('4.700,00')],
    ]);
    expect(el.textContent).not.toContain('NaN');
  });

  it('item selecionado que some da lista vira base 0', async () => {
    await pick('Reparos');
    host.items.set([{ name: 'Outro', groupId: 'debts', amountCents: 1000 }]);
    await settle();
    expect(rows()[1]).toEqual(['Economia simulada', brl('0,00')]);
  });

  it('valores derivados dos inputs: outro conjunto de dados e mudanca de resultado atual', async () => {
    host.current.set(100000);
    host.items.set([{ name: 'X', groupId: 'lifestyle', amountCents: 20000 }]);
    await settle();
    expect(rows()).toEqual([
      ['Resultado atual', brl('1.000,00')],
      ['Economia simulada', brl('20,00')],
      ['Resultado simulado', brl('1.020,00')],
    ]);
    host.current.set(250000);
    await settle();
    expect(rows()).toEqual([
      ['Resultado atual', brl('2.500,00')],
      ['Economia simulada', brl('20,00')],
      ['Resultado simulado', brl('2.520,00')],
    ]);
  });

  it('callout "Apenas uma simulação" literal', () => {
    const note = el.querySelector('[role="note"]')!;
    const t = text(note);
    expect(t).toContain('Apenas uma simulação');
    expect(t).toContain(
      'Os lançamentos ficam intactos. Confira quais despesas podem ser reduzidas antes de planejar mudanças.',
    );
  });

  it('nao renderiza footer', () => {
    expect(el.querySelector('footer')).toBeNull();
  });

  describe('dismissed', () => {
    let emitted: number;
    beforeEach(() => {
      emitted = 0;
      const cmp = fixture.debugElement.query((d) => d.componentInstance instanceof SimulateReductionModal)
        .componentInstance as SimulateReductionModal;
      cmp.dismissed.subscribe(() => emitted++);
    });

    it('emite uma vez ao clicar no X', () => {
      el.querySelector<HTMLButtonElement>('button[data-close]')!.click();
      expect(emitted).toBe(1);
    });

    it('emite uma vez no cancel (Escape)', () => {
      dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
      expect(emitted).toBe(1);
    });

    it('emite uma vez no backdrop', () => {
      dialog().dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      dialog().dispatchEvent(new MouseEvent('click', { bubbles: true }));
      expect(emitted).toBe(1);
    });
  });

  it('sem hex nem overflow-hidden no HTML renderizado', () => {
    const html = el.innerHTML;
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(html).not.toContain('overflow-hidden');
  });
});
