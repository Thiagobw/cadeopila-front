import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionsTable } from '../../../../shared/components/organisms/transactions-table/transactions-table';
import type { Transaction } from '../../dashboard.models';
import { RecentTransactions } from './recent-transactions';

const items: Transaction[] = [
  { id: 'tx-1', description: 'Supermercado Central', category: 'Alimentação', date: '2026-12-30', amount: -248.9, status: 'approved', icon: 'cart' },
  { id: 'tx-2', description: 'Serviço de design', category: 'Depósito', date: '2026-12-30', amount: 1200, status: 'approved', icon: 'arrow-in' },
];

@Component({
  imports: [RecentTransactions],
  template: `<app-recent-transactions title="x" class="mt-4" label="Últimas transações" [items]="items" />`,
})
class Host {
  items = items;
}

describe('RecentTransactions', () => {
  let fixture: ComponentFixture<RecentTransactions>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown> = {}) {
    fixture = TestBed.createComponent(RecentTransactions);
    const all = { label: 'Últimas transações', items, ...inputs };
    for (const [k, v] of Object.entries(all)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    el = fixture.nativeElement;
  }
  const q = (sel: string) => el.querySelector(sel) as HTMLElement | null;
  const cls = (e: Element) => (e.getAttribute('class') ?? '').split(/\s+/);

  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [RecentTransactions, Host] }).compileComponents(),
  );

  it('renders app-transactions-table with the items', async () => {
    await render();
    expect(q('app-transactions-table')).not.toBeNull();
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(q('caption')!.textContent!.trim()).toBe('Últimas transações');
  });

  it('forwards the default and custom emptyMessage', async () => {
    await render({ items: [] });
    expect(q('p[role="region"]')!.textContent!.trim()).toBe('Nenhuma transação recente');
    await render({ items: [], emptyMessage: 'Vazio' });
    expect(q('p[role="region"]')!.textContent!.trim()).toBe('Vazio');
  });

  it('forwards userClass to the scroll wrapper and empty region exactly once', async () => {
    await render({ class: 'mt-2' });
    expect(cls(q('[data-scroll]')!)).toContain('mt-2');
    await render({ items: [], class: 'mt-2' });
    expect(cls(q('p[role="region"]')!)).toContain('mt-2');
  });

  it('does not add userClass to the inner app-transactions-table host', async () => {
    await render({ class: 'mt-2' });
    expect(cls(q('app-transactions-table')!)).not.toContain('mt-2');
  });

  it('keeps showLastRowBorder off: last row has no border', async () => {
    await render();
    const rows = Array.from(el.querySelectorAll('tbody tr'));
    expect(cls(rows[rows.length - 1])).not.toContain('border-b');
    expect(cls(rows[0])).toContain('border-neutral-trilho');
    const inner = fixture.debugElement.children[0].componentInstance as TransactionsTable;
    expect(inner.showLastRowBorder()).toBe(false);
  });

  it('has block min-w-0 on the host and neutralizes the static title', async () => {
    await render();
    expect(cls(el)).toContain('block');
    expect(cls(el)).toContain('min-w-0');
    const host = TestBed.createComponent(Host);
    await host.whenStable();
    const rt = host.nativeElement.querySelector('app-recent-transactions') as HTMLElement;
    expect(rt.hasAttribute('title')).toBe(false);
    expect(rt.classList.contains('mt-4')).toBe(true);
  });
});
