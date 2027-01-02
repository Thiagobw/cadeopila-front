import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthResultModal } from './month-result-modal';

const NBSP = String.fromCharCode(0xa0);

@Component({
  selector: 'app-test-host',
  imports: [MonthResultModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-month-result-modal
    [depositsCents]="deposits()"
    [expensesCents]="expenses()"
    [resultCents]="result()"
  />`,
})
class TestHost {
  readonly deposits = signal(998000);
  readonly expenses = signal(528000);
  readonly result = signal(470000);
}

describe('MonthResultModal', () => {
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

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    await settle();
  });

  it('renderiza app-modal com titulo "Resultado do mês" em h2', () => {
    expect(el.querySelector('app-modal')).not.toBeNull();
    expect(text(el.querySelector('h2')!)).toBe('Resultado do mês');
  });

  it('abre o dialog na primeira renderizacao', () => {
    expect(dialog().open).toBe(true);
    expect(dialog().hasAttribute('open')).toBe(true);
  });

  it('usa OnPush e host block min-w-0', () => {
    const hostEl = el.querySelector('app-month-result-modal') as HTMLElement;
    const def = (MonthResultModal as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp;
    expect(def.onPush).toBe(true);
    expect(hostEl.classList.contains('block')).toBe(true);
    expect(hostEl.classList.contains('min-w-0')).toBe(true);
  });

  it('paragrafo literal com tipografia 13/19 e text-text-muted, em coluna com gap de 14px', () => {
    // apenas o paragrafo do corpo (o callout tem os proprios <p>)
    const ps = Array.from(el.querySelectorAll('[data-body] > div > p'));
    expect(ps.map(text)).toEqual([
      'A análise considera apenas transações aprovadas. As saídas incluem saques, compras e transferências enviadas.',
    ]);
    for (const c of ['text-[13px]', 'leading-[19px]', 'text-text-muted']) {
      expect(ps[0].classList.contains(c)).toBe(true);
    }
    const container = ps[0].parentElement as HTMLElement;
    expect(container.classList.contains('flex-col')).toBe(true);
    expect(container.classList.contains('gap-[14px]')).toBe(true);
  });

  it('3 linhas com rotulos e valores literais para os numeros do mock', () => {
    expect(rows()).toEqual([
      ['Depósitos', `R$${NBSP}9.980,00`],
      ['Saídas', `R$${NBSP}5.280,00`],
      ['Resultado', `R$${NBSP}4.700,00`],
    ]);
  });

  it('valores sao dinamicos: outro conjunto de dados', async () => {
    host.deposits.set(150000);
    host.expenses.set(40000);
    host.result.set(110000);
    await settle();
    expect(rows()).toEqual([
      ['Depósitos', `R$${NBSP}1.500,00`],
      ['Saídas', `R$${NBSP}400,00`],
      ['Resultado', `R$${NBSP}1.100,00`],
    ]);
  });

  it('mostra o resultado como recebido, sem recalcular', async () => {
    host.result.set(999);
    await settle();
    expect(rows()[2]).toEqual(['Resultado', `R$${NBSP}9,99`]);
  });

  it('exibe nota "Saldo disponível" literal com role note', () => {
    const note = el.querySelector('[role="note"]');
    expect(note).not.toBeNull();
    const t = text(note!);
    expect(t).toContain('Saldo disponível');
    expect(t).toContain(
      'O saldo da conta inclui o dinheiro que já estava lá e as transferências recebidas. Esses valores ficam fora da receita do mês.',
    );
  });

  it('nao renderiza footer', () => {
    expect(el.querySelector('footer')).toBeNull();
  });

  describe('dismissed', () => {
    let emitted: number;
    beforeEach(() => {
      emitted = 0;
      const cmp = fixture.debugElement.query((d) => d.componentInstance instanceof MonthResultModal)
        .componentInstance as MonthResultModal;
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
