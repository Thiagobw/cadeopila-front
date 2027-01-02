import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { AccountLimits } from '../../dashboard.models';
import { BalanceLimitsModal } from './balance-limits-modal';

const NBSP = String.fromCharCode(0xa0);

@Component({
  selector: 'app-test-host',
  imports: [BalanceLimitsModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-balance-limits-modal [balance]="balance()" [limits]="limits()" />`,
})
class TestHost {
  readonly balance = signal(12450.9);
  readonly limits = signal<AccountLimits>({ perOutgoing: 5000, daily: 8000, usedToday: 248.9 });
}

describe('BalanceLimitsModal', () => {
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

  it('renderiza app-modal com titulo "Saldo e limites" em h2', () => {
    expect(el.querySelector('app-modal')).not.toBeNull();
    expect(text(el.querySelector('h2')!)).toBe('Saldo e limites');
  });

  it('abre o dialog na primeira renderizacao', () => {
    expect(dialog().open).toBe(true);
    expect(dialog().hasAttribute('open')).toBe(true);
  });

  it('dois paragrafos literais com tipografia 13/19 e text-text-muted', () => {
    const ps = Array.from(el.querySelectorAll('[data-body] p'));
    expect(ps.map(text)).toEqual([
      'Posição atual da conta',
      'Inclui transferências recebidas. O resultado do mês considera apenas depósitos e saídas aprovadas.',
    ]);
    for (const p of ps) {
      for (const c of ['text-[13px]', 'leading-[19px]', 'text-text-muted']) {
        expect(p.classList.contains(c)).toBe(true);
      }
    }
    const container = ps[0].parentElement as HTMLElement;
    expect(container.classList.contains('flex-col')).toBe(true);
    expect(container.classList.contains('gap-[14px]')).toBe(true);
  });

  it('4 linhas com rotulos e valores literais', () => {
    expect(rows()).toEqual([
      ['Saldo disponível', `R$${NBSP}12.450,90`],
      ['Limite por saída', `R$${NBSP}5.000,00`],
      ['Limite diário', `R$${NBSP}8.000,00`],
      ['Disponível hoje para saídas', `R$${NBSP}7.751,10`],
    ]);
  });

  it('recalcula o disponivel hoje quando as entradas mudam', async () => {
    host.limits.set({ perOutgoing: 5000, daily: 8000, usedToday: 0 });
    await settle();
    expect(rows()[3]).toEqual(['Disponível hoje para saídas', `R$${NBSP}8.000,00`]);
    host.balance.set(100);
    await settle();
    expect(rows()[0]).toEqual(['Saldo disponível', `R$${NBSP}100,00`]);
  });

  it('nao renderiza footer', () => {
    expect(el.querySelector('footer')).toBeNull();
  });

  describe('dismissed', () => {
    let emitted: number;
    beforeEach(() => {
      emitted = 0;
      const cmp = fixture.debugElement.query((d) => d.componentInstance instanceof BalanceLimitsModal)
        .componentInstance as BalanceLimitsModal;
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
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(html).not.toContain('overflow-hidden');
  });
});
