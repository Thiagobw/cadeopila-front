import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { Transaction } from '../../../models/transaction';
import { TransactionsTable } from './transactions-table';

const NBSP = String.fromCharCode(0xa0);
const MINUS = String.fromCharCode(0x2212);

const fixture5: Transaction[] = [
  { id: 'tx-1', description: 'Supermercado Central', category: 'Alimentação', date: '2026-12-30', amount: -248.9, status: 'approved', icon: 'cart' },
  { id: 'tx-2', description: 'Serviço de design', category: 'Depósito', date: '2026-12-30', amount: 1200, status: 'approved', icon: 'arrow-in' },
  { id: 'tx-3', description: 'Uber', category: 'Transporte', date: '2026-12-29', amount: -32.4, status: 'approved', icon: 'car' },
  { id: 'tx-4', description: 'Restaurante Sabor', category: 'Lazer', date: '2026-12-29', amount: -146.7, status: 'approved', icon: 'cinema' },
  { id: 'tx-5', description: 'Cinema', category: 'Lazer', date: '2026-12-28', amount: -58, status: 'approved', icon: 'cinema' },
];

const expected = [
  { desc: 'Supermercado Central', cat: 'Alimentação', date: '30/12/2026', value: `${MINUS}${NBSP}R$${NBSP}248,90`, tone: 'text-negative' },
  { desc: 'Serviço de design', cat: 'Depósito', date: '30/12/2026', value: `+${NBSP}R$${NBSP}1.200,00`, tone: 'text-secondary' },
  { desc: 'Uber', cat: 'Transporte', date: '29/12/2026', value: `${MINUS}${NBSP}R$${NBSP}32,40`, tone: 'text-negative' },
  { desc: 'Restaurante Sabor', cat: 'Lazer', date: '29/12/2026', value: `${MINUS}${NBSP}R$${NBSP}146,70`, tone: 'text-negative' },
  { desc: 'Cinema', cat: 'Lazer', date: '28/12/2026', value: `${MINUS}${NBSP}R$${NBSP}58,00`, tone: 'text-negative' },
];

const tx = (over: Partial<Transaction> & { id: string }): Transaction => ({
  description: 'Item',
  category: 'Lazer',
  date: '2026-12-30',
  amount: -1,
  status: 'approved',
  icon: 'cart',
  ...over,
});

@Component({
  imports: [TransactionsTable],
  template: `<app-transactions-table title="x" label="Últimas transações" [items]="items" />`,
})
class Host {
  items = fixture5;
}

@Component({
  imports: [TransactionsTable],
  template: `<app-transactions-table label="x" [items]="items" showLastRowBorder />`,
})
class AttrHost {
  items = fixture5;
}

describe('TransactionsTable', () => {
  let fixture: ComponentFixture<TransactionsTable>;
  let el: HTMLElement;

  async function render(inputs: Record<string, unknown> = {}) {
    fixture = TestBed.createComponent(TransactionsTable);
    const all = { label: 'Últimas transações', items: fixture5, ...inputs };
    for (const [k, v] of Object.entries(all)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    el = fixture.nativeElement;
    return el;
  }
  async function update(inputs: Record<string, unknown>) {
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
  }
  const q = (sel: string, root: ParentNode = el) => root.querySelector(sel) as HTMLElement | null;
  const qa = (sel: string, root: ParentNode = el) => Array.from(root.querySelectorAll(sel)) as HTMLElement[];
  const cls = (e: Element) => (e.getAttribute('class') ?? '').split(/\s+/);
  const text = (e: Element | null) => e?.textContent?.trim() ?? '';
  const rows = () => qa('tbody tr');
  const cells = (r: HTMLElement) => qa('th, td', r);

  function expectClean() {
    const html = el.innerHTML;
    expect(html).not.toMatch(/NaN/);
    expect(html).not.toMatch(/Infinity/);
    expect(html).not.toMatch(/(^|[\s"'>(,])-0(?![.\d\w-])/);
  }

  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [TransactionsTable, Host, AttrHost] }).compileComponents(),
  );

  describe('Figma fixture', () => {
    beforeEach(() => render());

    it('renders 5 rows', () => expect(rows().length).toBe(5));

    it('renders description, category, date, value and tone per row', () => {
      rows().forEach((r, i) => {
        const c = cells(r);
        expect(c.length).toBe(6);
        expect(text(c[0])).toBe(expected[i].desc);
        expect(text(c[1])).toBe(expected[i].cat);
        expect(text(c[2])).toBe(expected[i].date);
        expect(text(c[4])).toBe(expected[i].value);
        expect(cls(c[4])).toContain(expected[i].tone);
      });
    });

    it('uses the category icon of each row', () => {
      rows().forEach((r) => {
        const icons = qa('app-icon', r);
        expect(icons.length).toBe(2);
        const svg = q('svg', icons[0])!;
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(svg.querySelector('path')!.getAttribute('d')).toBeTruthy();
      });
      const d = (i: number) => q('svg path', qa('app-icon', rows()[i])[0])!.getAttribute('d');
      expect(d(3)).toBe(d(4));
      expect(new Set([d(0), d(1), d(2), d(3)]).size).toBe(4);
    });

    it('sizes category icons (arrow-in 12.91, others 14.14) and chevrons 11.07', () => {
      const sizes = ['14.14', '12.91', '14.14', '14.14', '14.14'];
      rows().forEach((r, i) => {
        const [category, chevron] = qa('app-icon svg', r);
        expect(category.getAttribute('width')).toBe(sizes[i]);
        expect(category.getAttribute('height')).toBe(sizes[i]);
        expect(chevron.getAttribute('width')).toBe('11.07');
        expect(chevron.getAttribute('height')).toBe('11.07');
      });
    });

    it('draws the icon circle with bg-background and round shape', () => {
      rows().forEach((r) => {
        const circle = q('app-icon', r)!.parentElement!;
        expect(cls(circle)).toContain('bg-background');
        expect(cls(circle)).toContain('rounded-full');
        expect(cls(circle)).not.toContain('bg-surface-tint');
        expect(cls(circle)).not.toContain('bg-accent-soft');
      });
    });

    it('renders an approved badge with the default label', () => {
      rows().forEach((r) => {
        const badge = q('app-badge', r)!;
        expect(text(badge)).toBe('Aprovada');
        expect(cls(q('span', badge)!)).toContain('bg-surface-tint');
      });
    });

    it('has exact column headers with scope=col', () => {
      const ths = qa('thead th');
      expect(ths.length).toBe(6);
      expect(ths.map((t) => text(t))).toEqual([
        'DESCRIÇÃO', 'TIPO / CATEGORIA', 'DATA', 'STATUS', 'VALOR', 'Detalhes',
      ]);
      ths.forEach((t) => expect(t.getAttribute('scope')).toBe('col'));
      expect(cls(q('span', ths[5])!)).toContain('sr-only');
      expect(cls(ths[4])).toContain('text-right');
      expect(cls(ths[0])).toContain('text-text-muted');
      expect(cls(ths[0])).toContain('tracking-[0.8px]');
    });

    it('uses th scope=row for the description cell', () => {
      rows().forEach((r) => {
        const first = cells(r)[0];
        expect(first.tagName).toBe('TH');
        expect(first.getAttribute('scope')).toBe('row');
      });
    });

    it('has sr-only caption with the label', () => {
      const cap = q('caption')!;
      expect(text(cap)).toBe('Últimas transações');
      expect(cls(cap)).toContain('sr-only');
    });

    it('has colgroup with the 6 literal widths', () => {
      const cols = qa('colgroup col');
      expect(cols.length).toBe(6);
      expect(cols.map((c) => cls(c).find((x) => x.startsWith('w-[')))).toEqual([
        'w-[249px]', 'w-[153px]', 'w-[140px]', 'w-[128px]', 'w-[140px]', 'w-[26px]',
      ]);
    });

    it('keeps table min width and colgroup sum within 1200px viewport (no horizontal scroll)', () => {
      const table = q('table')!;
      expect(cls(table)).toContain('min-w-[836px]');
      expect(cls(table)).toContain('table-fixed');
      const sum = qa('colgroup col')
        .map((c) => cls(c).find((x) => x.startsWith('w-[')) ?? '')
        .map((x) => Number(/^w-\[(\d+)px\]$/.exec(x)?.[1]))
        .reduce((a, b) => a + b, 0);
      expect(sum).toBe(836);
      expect(sum).toBeLessThanOrEqual(838);
    });

    it('marks every chevron as decorative', () => {
      rows().forEach((r) => {
        const last = cells(r)[5];
        const svg = q('svg', last)!;
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(svg.getAttribute('aria-label')).toBeNull();
        expect(q('a, button', last)).toBeNull();
      });
    });

    it('has dividers below header and between rows, not after the last', () => {
      expect(cls(q('thead tr')!)).toContain('border-b');
      const rs = rows();
      rs.slice(0, -1).forEach((r) => {
        expect(cls(r)).toContain('border-b');
        expect(cls(r)).toContain('border-neutral-trilho');
      });
      expect(cls(rs[rs.length - 1])).not.toContain('border-b');
    });

    it('uses tabular-nums on date and value, nowrap on value', () => {
      rows().forEach((r) => {
        const c = cells(r);
        expect(cls(c[2])).toContain('tabular-nums');
        expect(cls(c[4])).toContain('tabular-nums');
        expect(cls(c[4])).toContain('whitespace-nowrap');
        expect(cls(c[4])).toContain('text-right');
      });
    });

    it('wraps in a horizontal scroll container', () => {
      const wrap = q('[data-scroll]')!;
      expect(cls(wrap)).toContain('overflow-x-auto');
      expect(cls(wrap)).toContain('max-w-full');
      expect(q('table', wrap)).not.toBeNull();
      expect(cls(q('table')!)).toContain('table-fixed');
    });

    it('contains sr-only content inside a relative scroll wrapper', () => {
      const wrap = q('[data-scroll]')!;
      expect(cls(wrap)).toContain('relative');
      expect(cls(wrap)).toContain('overflow-x-auto');
      const caption = q('caption.sr-only', wrap);
      const detalhes = Array.from(wrap.querySelectorAll('thead .sr-only')).find(
        (el) => el.textContent?.trim() === 'Detalhes',
      );
      expect(caption).not.toBeNull();
      expect(detalhes).toBeDefined();
      expect(wrap.contains(detalhes!)).toBe(true);
    });

    it('has no NaN/Infinity/-0', () => expectClean());
  });

  describe('icon size overrides', () => {
    const cases: [string, string][] = [
      ['briefcase', '14.14'],
      ['home', '14'],
      ['box', '15'],
      ['arrow-in', '12.91'],
      ['cart', '14.14'],
    ];
    for (const [icon, size] of cases) {
      it(`sizes ${icon} at ${size}`, async () => {
        await render({ items: [tx({ id: 'i', icon: icon as Transaction['icon'] })] });
        const svg = q('app-icon svg', rows()[0])!;
        expect(svg.getAttribute('width')).toBe(size);
        expect(svg.getAttribute('height')).toBe(size);
      });
    }
  });

  describe('showLastRowBorder', () => {
    it('is off by default: last row has no border', async () => {
      await render();
      const rs = rows();
      expect(cls(rs[rs.length - 1])).not.toContain('border-b');
      expect(cls(rs[rs.length - 1])).not.toContain('border-border');
    });

    it('true: last row has border-b border-border, others keep trilho, header keeps trilho', async () => {
      await render({ showLastRowBorder: true });
      const rs = rows();
      const last = cls(rs[rs.length - 1]);
      expect(last).toContain('border-b');
      expect(last).toContain('border-border');
      expect(last).not.toContain('border-neutral-trilho');
      rs.slice(0, -1).forEach((r) => {
        expect(cls(r)).toContain('border-b');
        expect(cls(r)).toContain('border-neutral-trilho');
        expect(cls(r)).not.toContain('border-border');
      });
      expect(cls(q('thead tr')!)).toContain('border-neutral-trilho');
    });

    it('true with a single row borders that row with border-border', async () => {
      await render({ items: [tx({ id: 'only' })], showLastRowBorder: true });
      expect(cls(rows()[0])).toContain('border-border');
    });

    it('accepts the boolean attribute form', async () => {
      const host = TestBed.createComponent(AttrHost);
      await host.whenStable();
      const last = Array.from(host.nativeElement.querySelectorAll('tbody tr')).pop() as HTMLElement;
      expect(cls(last)).toContain('border-border');
    });
  });

  describe('rejected status', () => {
    it('renders a rejected badge and negative tone', async () => {
      await render({
        items: [...fixture5, tx({ id: 'rej', description: 'Aluguel', amount: -6200, status: 'rejected' })],
      });
      const rs = rows();
      expect(rs.length).toBe(6);
      const badge = q('app-badge', rs[5])!;
      expect(text(badge)).toBe('Rejeitada');
      expect(cls(q('span', badge)!)).toContain('bg-accent-soft');
      expect(qa('span', badge).some((s) => cls(s).includes('bg-accent'))).toBe(true);
      const value = cells(rs[5])[4];
      expect(text(value)).toBe(`${MINUS}${NBSP}R$${NBSP}6.200,00`);
      expect(cls(value)).toContain('text-negative');
      rs.slice(0, 5).forEach((r) => expect(text(q('app-badge', r))).toBe('Aprovada'));
    });
  });

  describe('empty state', () => {
    it('renders only a region with the default message', async () => {
      await render({ items: [] });
      expect(q('table')).toBeNull();
      const p = q('p[role="region"]')!;
      expect(p.getAttribute('aria-label')).toBe('Últimas transações');
      expect(text(p)).toBe('Nenhuma transação');
    });

    it('default emptyMessage is the generic text', async () => {
      await render({ items: [] });
      expect(text(q('p[role="region"]'))).toBe('Nenhuma transação');
    });

    it('renders a custom message and userClass', async () => {
      await render({ items: [], emptyMessage: 'Vazio', class: 'mt-2' });
      const p = q('p[role="region"]')!;
      expect(text(p)).toBe('Vazio');
      expect(cls(p)).toContain('mt-2');
      expect(cls(p)).toContain('text-text-muted');
    });
  });

  describe('amounts', () => {
    it('zero has no sign and text-text-main', async () => {
      await render({ items: [tx({ id: 'z', amount: 0 })] });
      const c = cells(rows()[0])[4];
      expect(text(c)).toBe(`R$${NBSP}0,00`);
      expect(cls(c)).toContain('text-text-main');
      expectClean();
    });

    it('negative zero has no sign', async () => {
      await render({ items: [tx({ id: 'z', amount: -0 })] });
      expect(text(cells(rows()[0])[4])).toBe(`R$${NBSP}0,00`);
      expectClean();
    });

    it('positive carries the plus sign', async () => {
      await render({ items: [tx({ id: 'p', amount: 10 })] });
      const c = cells(rows()[0])[4];
      expect(text(c)).toBe(`+${NBSP}R$${NBSP}10,00`);
      expect(cls(c)).toContain('text-secondary');
    });

    it('negative with minus sign has text-negative', async () => {
      await render({ items: [tx({ id: 'm', amount: -0.01 })] });
      const c = cells(rows()[0])[4];
      expect(text(c)).toBe(`${MINUS}${NBSP}R$${NBSP}0,01`);
      expect(cls(c)).toContain('text-negative');
    });

    it('positive 0.01 has plus sign and text-secondary', async () => {
      await render({ items: [tx({ id: 'p', amount: 0.01 })] });
      const c = cells(rows()[0])[4];
      expect(text(c)).toBe(`+${NBSP}R$${NBSP}0,01`);
      expect(cls(c)).toContain('text-secondary');
    });

    // Intl pt-BR (2 casas): 0.004 -> "0,00"; 0.005 e -0.005 -> "0,01" (meio arredonda para cima em modulo).
    const rounding: { v: number; value: string; tone: string }[] = [
      { v: -0.001, value: `R$${NBSP}0,00`, tone: 'text-text-main' },
      { v: 0.004, value: `R$${NBSP}0,00`, tone: 'text-text-main' },
      { v: -0.004, value: `R$${NBSP}0,00`, tone: 'text-text-main' },
      { v: 0.005, value: `+${NBSP}R$${NBSP}0,01`, tone: 'text-secondary' },
      { v: -0.005, value: `${MINUS}${NBSP}R$${NBSP}0,01`, tone: 'text-negative' },
    ];
    for (const { v, value, tone } of rounding) {
      it(`tone agrees with displayed text for ${v}`, async () => {
        await render({ items: [tx({ id: 'r', amount: v })] });
        const c = cells(rows()[0])[4];
        expect(text(c)).toBe(value);
        expect(cls(c)).toContain(tone);
        for (const other of ['text-negative', 'text-secondary', 'text-text-main']) {
          if (other !== tone) expect(cls(c)).not.toContain(other);
        }
        expectClean();
      });
    }

    it('non-finite renders em dash with neutral tone', async () => {
      for (const v of [NaN, Infinity, -Infinity]) {
        await render({ items: [tx({ id: 'n', amount: v })] });
        const c = cells(rows()[0])[4];
        expect(text(c)).toBe('—');
        expect(cls(c)).toContain('text-text-main');
        expectClean();
      }
    });
  });

  describe('long text', () => {
    it('does not truncate and allows wrapping', async () => {
      const long40 = 'A'.repeat(45);
      const long200 = 'B'.repeat(200);
      await render({ items: [tx({ id: 'a', description: long40 }), tx({ id: 'b', description: long200 })] });
      const rs = rows();
      expect(text(cells(rs[0])[0])).toBe(long40);
      expect(text(cells(rs[1])[0])).toBe(long200);
      const html = el.innerHTML;
      expect(html).not.toMatch(/\btruncate\b/);
      expect(html).not.toMatch(/overflow-hidden/);
      expect(html).not.toMatch(/text-ellipsis/);
      expect(el.querySelectorAll('.wrap-anywhere').length).toBeGreaterThan(0);
      expect(cls(cells(rs[0])[0])).toContain('h-[44px]');
    });
  });

  describe('dates', () => {
    it('invalid date renders em dash', async () => {
      await render({ items: [tx({ id: 'd', date: 'nope' })] });
      expect(text(cells(rows()[0])[2])).toBe('—');
    });

    it('ISO date has no timezone shift', async () => {
      await render({ items: [tx({ id: 'd', date: '2026-01-01' }), tx({ id: 'e', date: '2026-12-31' })] });
      expect(cells(rows()[0])[2].textContent!.trim()).toBe('01/01/2026');
      expect(cells(rows()[1])[2].textContent!.trim()).toBe('31/12/2026');
    });
  });

  describe('dynamic updates', () => {
    it('follows add, remove and reorder', async () => {
      await render();
      const names = () => rows().map((r) => text(cells(r)[0]));
      await update({ items: [...fixture5].reverse() });
      expect(names()).toEqual(['Cinema', 'Restaurante Sabor', 'Uber', 'Serviço de design', 'Supermercado Central']);
      await update({ items: fixture5.slice(1, 3) });
      expect(names()).toEqual(['Serviço de design', 'Uber']);
      await update({ items: [...fixture5.slice(1, 3), tx({ id: 'new', description: 'Novo' })] });
      expect(names()).toEqual(['Serviço de design', 'Uber', 'Novo']);
      await update({ items: [] });
      expect(q('table')).toBeNull();
      expect(q('p[role="region"]')).not.toBeNull();
      await update({ items: fixture5 });
      expect(rows().length).toBe(5);
    });

    it('keeps DOM nodes stable for stable ids on reorder', async () => {
      await render();
      const before = rows();
      await update({ items: [fixture5[1], fixture5[0], ...fixture5.slice(2)] });
      const after = rows();
      expect(after[0]).toBe(before[1]);
      expect(after[1]).toBe(before[0]);
    });
  });

  describe('host', () => {
    it('applies userClass on the wrapper', async () => {
      await render({ class: 'mt-4' });
      expect(cls(q('[data-scroll]')!)).toContain('mt-4');
    });

    it('neutralizes the static title attribute', async () => {
      const host = TestBed.createComponent(Host);
      await host.whenStable();
      const rt = host.nativeElement.querySelector('app-transactions-table') as HTMLElement;
      expect(rt.hasAttribute('title')).toBe(false);
    });

    it('is display block', async () => {
      await render();
      expect(cls(el)).toContain('block');
    });

    it('has min-w-0 on the host', async () => {
      await render();
      expect(cls(el)).toContain('block');
      expect(cls(el)).toContain('min-w-0');
    });
  });
});
