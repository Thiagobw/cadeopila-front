import { TRANSACTIONS_MOCK as mock } from '../../shared/mocks/transactions.mock';
import { paginate } from '../../shared/utils/paginate';

const PAGE_1 = [
  ['Supermercado Central', 'Alimentação', '2026-12-30', -248.9, 'approved'],
  ['Serviço de design', 'Serviços', '2026-12-30', 1200, 'approved'],
  ['Uber', 'Transporte', '2026-12-29', -32.4, 'approved'],
  ['Restaurante Sabor', 'Alimentação', '2026-12-29', -96.7, 'approved'],
  ['Cinema', 'Lazer', '2026-12-28', -58, 'approved'],
  ['Farmácia', 'Outros', '2026-12-27', -85.9, 'approved'],
  ['Compra on-line', 'Outros', '2026-12-26', -6200, 'rejected'],
  ['Aluguel', 'Moradia', '2026-12-25', -1848, 'approved'],
  ['Academia', 'Outros', '2026-12-23', -336.5, 'approved'],
  ['Combustível', 'Transporte', '2026-12-20', -918, 'approved'],
] as const;

describe('TRANSACTIONS_MOCK (paginacao da feature)', () => {
  it('pagina 1 e igual as 10 linhas do Figma, campo a campo', () => {
    const page = paginate(mock, 1).items;
    expect(page).toHaveLength(10);
    page.forEach((t, i) => {
      const [description, category, date, amount, status] = PAGE_1[i];
      expect(t.description).toBe(description);
      expect(t.category).toBe(category);
      expect(t.date).toBe(date);
      expect(t.amount).toBe(amount);
      expect(t.status).toBe(status);
    });
  });
});
