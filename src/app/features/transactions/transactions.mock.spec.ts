import { resolveCategoryIcon } from '../../shared/utils/transaction-category';
import { TRANSACTIONS_MOCK as mock } from './transactions.mock';
import { paginate, summarizeTransactions } from './transactions.utils';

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

const cents = (n: number) => Math.round(n * 100);

describe('TRANSACTIONS_MOCK', () => {
  it('tem 18 itens com ids unicos', () => {
    expect(mock).toHaveLength(18);
    expect(new Set(mock.map((t) => t.id)).size).toBe(18);
  });

  it('17 aprovadas e 1 rejeitada', () => {
    expect(mock.filter((t) => t.status === 'approved')).toHaveLength(17);
    expect(mock.filter((t) => t.status === 'rejected')).toHaveLength(1);
  });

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

  it('datas ISO validas, em dezembro/2026 e em ordem decrescente', () => {
    mock.forEach((t) => {
      expect(t.date).toMatch(/^2026-12-\d{2}$/);
      expect(new Date(`${t.date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(t.date);
    });
    for (let i = 1; i < mock.length; i++) {
      expect(mock[i - 1].date >= mock[i].date).toBe(true);
    }
  });

  it('icone sempre igual a resolveCategoryIcon(category)', () => {
    mock.forEach((t) => expect(t.icon).toBe(resolveCategoryIcon(t.category)));
  });

  it('summarize fecha exatamente os 6 numeros do Figma', () => {
    expect(summarizeTransactions(mock)).toEqual({
      approvedVolume: 15260,
      approvedCount: 17,
      rejectedCount: 1,
      largestApproved: 8780,
      smallestApproved: 32.4,
      rejectedVolume: 6200,
    });
  });

  it('depositos aprovados = 9.980,00 e saidas aprovadas = 5.280,00', () => {
    const approved = mock.filter((t) => t.status === 'approved');
    const deposits = approved.filter((t) => t.amount > 0).reduce((s, t) => s + cents(t.amount), 0);
    const expenses = approved.filter((t) => t.amount < 0).reduce((s, t) => s + cents(-t.amount), 0);
    expect(deposits).toBe(998000);
    expect(expenses).toBe(528000);
  });

  it('maior e menor aprovados sao unicos', () => {
    const abs = mock.filter((t) => t.status === 'approved').map((t) => Math.abs(t.amount));
    expect(abs.filter((v) => v === 8780)).toHaveLength(1);
    expect(abs.filter((v) => v === 32.4)).toHaveLength(1);
  });
});
