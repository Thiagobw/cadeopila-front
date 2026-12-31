import type { Transaction } from '../../shared/models/transaction';
import { filterTransactions, paginate, summarizeTransactions, transactionType } from './transactions.utils';

function tx(over: Partial<Transaction> & { id: string }): Transaction {
  return {
    description: 'x',
    category: 'Outros',
    date: '2026-12-10',
    amount: -10,
    status: 'approved',
    icon: 'box',
    ...over,
  };
}

describe('transactionType', () => {
  it.each([
    [-248.9, 'expense'],
    [1200, 'deposit'],
    [0.005, 'deposit'],
    [-0.005, 'expense'],
    [0.01, 'deposit'],
    [-0.01, 'expense'],
    [0, 'neutral'],
    [-0, 'neutral'],
    [-0.001, 'neutral'],
    [0.004, 'neutral'],
    [-0.004, 'neutral'],
    [NaN, 'neutral'],
    [Infinity, 'neutral'],
    [-Infinity, 'neutral'],
  ])('amount %s => %s', (amount, expected) => {
    expect(transactionType(amount)).toBe(expected);
  });
});

describe('filterTransactions', () => {
  const items: Transaction[] = [
    tx({ id: 'a', date: '2026-12-30', amount: -50, status: 'approved' }),
    tx({ id: 'b', date: '2026-12-20', amount: 100, status: 'approved' }),
    tx({ id: 'c', date: '2026-12-10', amount: -70, status: 'rejected' }),
    tx({ id: 'd', date: '2026-12-01', amount: 0, status: 'approved' }),
    tx({ id: 'e', date: '2026-11-30', amount: 0.004, status: 'rejected' }),
  ];
  const ids = (r: Transaction[]) => r.map((t) => t.id);

  it('sem filtros / all retorna tudo, em novo array', () => {
    const r = filterTransactions(items, {});
    expect(ids(r)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(r).not.toBe(items);
    expect(ids(filterTransactions(items, { type: 'all', status: 'all' }))).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('tipo deposit/expense usa transactionType; neutro so entra em all', () => {
    expect(ids(filterTransactions(items, { type: 'deposit' }))).toEqual(['b']);
    expect(ids(filterTransactions(items, { type: 'expense' }))).toEqual(['a', 'c']);
  });

  it('status', () => {
    expect(ids(filterTransactions(items, { status: 'rejected' }))).toEqual(['c', 'e']);
    expect(ids(filterTransactions(items, { status: 'approved' }))).toEqual(['a', 'b', 'd']);
  });

  it('De/Ate inclusivos nas bordas', () => {
    expect(ids(filterTransactions(items, { from: '2026-12-10', to: '2026-12-20' }))).toEqual(['b', 'c']);
  });

  it('so De', () => {
    expect(ids(filterTransactions(items, { from: '2026-12-20' }))).toEqual(['a', 'b']);
  });

  it('so Ate', () => {
    expect(ids(filterTransactions(items, { to: '2026-12-01' }))).toEqual(['d', 'e']);
  });

  it('De > Ate (ambos validos) => []', () => {
    expect(filterTransactions(items, { from: '2026-12-20', to: '2026-12-10' })).toEqual([]);
  });

  it('De == Ate retorna o dia', () => {
    expect(ids(filterTransactions(items, { from: '2026-12-20', to: '2026-12-20' }))).toEqual(['b']);
  });

  it.each([[''], [undefined], [null], ['1/2/2026'], ['2026-12-1'], ['01/12/2026'], ['abc'], ['2026-12-01T00:00']])(
    'limite malformado/vazio %s = sem limite',
    (bad) => {
      expect(filterTransactions(items, { from: bad as string, to: bad as string })).toHaveLength(5);
    },
  );

  it('limite malformado ignorado enquanto o outro vale; invertido so conta se ambos validos', () => {
    expect(ids(filterTransactions(items, { from: 'lixo', to: '2026-12-01' }))).toEqual(['d', 'e']);
    expect(ids(filterTransactions(items, { from: '2026-12-20', to: 'lixo' }))).toEqual(['a', 'b']);
  });

  it('combinacao tipo + status + periodo', () => {
    expect(ids(filterTransactions(items, { type: 'expense', status: 'approved', from: '2026-12-25' }))).toEqual(['a']);
  });

  it('nao muta a entrada e preserva a ordem', () => {
    const copy = structuredClone(items);
    const frozen = Object.freeze([...items]);
    const r = filterTransactions(frozen, { status: 'approved' });
    expect(items).toEqual(copy);
    expect(ids(r)).toEqual(['a', 'b', 'd']);
  });
});

describe('summarizeTransactions', () => {
  it('lista vazia', () => {
    expect(summarizeTransactions([])).toEqual({
      approvedVolume: 0,
      approvedCount: 0,
      rejectedCount: 0,
      largestApproved: null,
      smallestApproved: null,
      rejectedVolume: 0,
    });
  });

  it('so rejeitadas: maior/menor null e volume rejeitado somado', () => {
    const s = summarizeTransactions([
      tx({ id: '1', amount: -6200, status: 'rejected' }),
      tx({ id: '2', amount: 10, status: 'rejected' }),
    ]);
    expect(s).toEqual({
      approvedVolume: 0,
      approvedCount: 0,
      rejectedCount: 2,
      largestApproved: null,
      smallestApproved: null,
      rejectedVolume: 6210,
    });
  });

  it('usa abs, so aprovadas definem maior/menor; rejeitada nao influencia', () => {
    const s = summarizeTransactions([
      tx({ id: '1', amount: -50 }),
      tx({ id: '2', amount: 300 }),
      tx({ id: '3', amount: -9999, status: 'rejected' }),
      tx({ id: '4', amount: 1, status: 'rejected' }),
    ]);
    expect(s.approvedVolume).toBe(350);
    expect(s.approvedCount).toBe(2);
    expect(s.rejectedCount).toBe(2);
    expect(s.largestApproved).toBe(300);
    expect(s.smallestApproved).toBe(50);
    expect(s.rejectedVolume).toBe(10000);
  });

  it('soma em centavos: 0.1 + 0.2 => 0.3 exato', () => {
    const s = summarizeTransactions([tx({ id: '1', amount: 0.1 }), tx({ id: '2', amount: -0.2 })]);
    expect(s.approvedVolume).toBe(0.3);
  });

  it('soma exata de varios valores de 2 casas sem ruido de float', () => {
    const s = summarizeTransactions(
      [19.99, 0.01, 0.1, 0.2, 33.33].map((amount, i) => tx({ id: String(i), amount })),
    );
    expect(s.approvedVolume).toBe(53.63);
  });

  it('valor 0 aprovado conta e vira o menor', () => {
    const s = summarizeTransactions([tx({ id: '1', amount: 0 }), tx({ id: '2', amount: 5 })]);
    expect(s.smallestApproved).toBe(0);
    expect(s.approvedCount).toBe(2);
  });

  it('nao finitos: contam no count do status, mas ficam fora de volume/maior/menor', () => {
    const s = summarizeTransactions([
      tx({ id: '1', amount: NaN }),
      tx({ id: '2', amount: Infinity }),
      tx({ id: '3', amount: -20 }),
      tx({ id: '4', amount: -Infinity, status: 'rejected' }),
    ]);
    expect(s).toEqual({
      approvedVolume: 20,
      approvedCount: 3,
      rejectedCount: 1,
      largestApproved: 20,
      smallestApproved: 20,
      rejectedVolume: 0,
    });
  });

  it('aprovadas so com nao finitos: maior/menor null', () => {
    const s = summarizeTransactions([tx({ id: '1', amount: NaN })]);
    expect(s.approvedCount).toBe(1);
    expect(s.largestApproved).toBeNull();
    expect(s.smallestApproved).toBeNull();
    expect(s.approvedVolume).toBe(0);
  });
});

describe('paginate', () => {
  const list = Array.from({ length: 18 }, (_, i) => i + 1);

  it('0 itens: totalPages 1, currentPage 1, items []', () => {
    expect(paginate([], 1)).toEqual({ items: [], totalItems: 0, totalPages: 1, currentPage: 1, pageSize: 10 });
    expect(paginate([], 5).currentPage).toBe(1);
  });

  it('pagina 1 de 18', () => {
    const r = paginate(list, 1);
    expect(r.items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(r).toMatchObject({ totalItems: 18, totalPages: 2, currentPage: 1, pageSize: 10 });
  });

  it('ultima parcial 11-18', () => {
    const r = paginate(list, 2);
    expect(r.items).toEqual([11, 12, 13, 14, 15, 16, 17, 18]);
    expect(r.currentPage).toBe(2);
  });

  it('multiplo exato de pageSize', () => {
    expect(paginate(list.slice(0, 10), 1).totalPages).toBe(1);
    expect(paginate(list.slice(0, 10), 2).currentPage).toBe(1);
  });

  it.each([
    [0, 10],
    [-5, 10],
    [NaN, 10],
    [Infinity, 10],
    [-Infinity, 10],
    [5.7, 5],
    [0.5, 1],
    [3, 3],
  ])('pageSize %s => %s', (input, expected) => {
    expect(paginate(list, 1, input).pageSize).toBe(expected);
  });

  it('pageSize fracionario fatia corretamente', () => {
    const r = paginate(list, 2, 5.7);
    expect(r.items).toEqual([6, 7, 8, 9, 10]);
    expect(r.totalPages).toBe(4);
  });

  it.each([
    [0, 1],
    [-3, 1],
    [99, 2],
    [NaN, 1],
    [Infinity, 1],
    [-Infinity, 1],
    [1.9, 1],
    [2.9, 2],
  ])('currentPage %s => %s', (input, expected) => {
    expect(paginate(list, input).currentPage).toBe(expected);
  });

  it('nao muta a entrada e retorna nova fatia', () => {
    const frozen = Object.freeze([...list]);
    const r = paginate(frozen, 1);
    expect(r.items).not.toBe(frozen);
    expect(list).toHaveLength(18);
  });
});
