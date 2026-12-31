import type { Transaction, TransactionStatus } from '../../shared/models/transaction';
import { resolveCategoryIcon } from '../../shared/utils/transaction-category';

function row(
  n: number,
  description: string,
  category: string,
  date: string,
  amount: number,
  status: TransactionStatus = 'approved',
): Transaction {
  return {
    id: `txn-${String(n).padStart(2, '0')}`,
    description,
    category,
    date,
    amount,
    status,
    icon: resolveCategoryIcon(category),
  };
}

/**
 * Mock da pagina Transacoes (Figma 169:590), ordem decrescente por data.
 * - txn-01..txn-10 (pagina 1): lidas do frame.
 * - txn-11..txn-18 (pagina 2): INFERIDAS (nao existem no frame), calibradas para fechar o
 *   sumario do Figma (volume aprovado 15.260,00; maior 8.780,00; menor 32,40) e o dashboard
 *   (depositos 9.980,00; saidas 5.280,00).
 */
export const TRANSACTIONS_MOCK: readonly Transaction[] = [
  row(1, 'Supermercado Central', 'Alimentação', '2026-12-30', -248.9),
  row(2, 'Serviço de design', 'Serviços', '2026-12-30', 1200),
  row(3, 'Uber', 'Transporte', '2026-12-29', -32.4),
  row(4, 'Restaurante Sabor', 'Alimentação', '2026-12-29', -96.7),
  row(5, 'Cinema', 'Lazer', '2026-12-28', -58),
  row(6, 'Farmácia', 'Outros', '2026-12-27', -85.9),
  row(7, 'Compra on-line', 'Outros', '2026-12-26', -6200, 'rejected'),
  row(8, 'Aluguel', 'Moradia', '2026-12-25', -1848),
  row(9, 'Academia', 'Outros', '2026-12-23', -336.5),
  row(10, 'Combustível', 'Transporte', '2026-12-20', -918),
  // --- INFERIDAS (pagina 2) ---
  row(11, 'Padaria', 'Alimentação', '2026-12-19', -42.5),
  row(12, 'Manutenção do carro', 'Transporte', '2026-12-18', -650),
  row(13, 'Conta de internet', 'Moradia', '2026-12-15', -119.9),
  row(14, 'Streaming', 'Lazer', '2026-12-14', -55.9),
  row(15, 'Feira', 'Alimentação', '2026-12-08', -187.3),
  row(16, 'Conta de luz', 'Moradia', '2026-12-05', -390),
  row(17, 'Pet shop', 'Outros', '2026-12-03', -210),
  row(18, 'Salário', 'Depósito', '2026-12-01', 8780),
];
