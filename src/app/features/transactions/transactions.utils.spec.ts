import { paginate } from './transactions.utils';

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
