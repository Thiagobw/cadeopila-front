import type { ExpenseAnalysisData } from './expense-analysis.models';

/**
 * Mock calibrado ao Figma 174:972 (Dezembro de 2026). Tudo em centavos inteiros,
 * valores literais (nenhum calculo em runtime).
 *
 * Origem dos valores: `// Figma` = lido do Figma; `// inferido` = derivado para
 * fechar os totais. Total de despesas = 528000 (derivado das categorias).
 *
 * Serie diaria: dia 6 exato do Figma (211500); os demais dias sao INFERIDOS a
 * partir das alturas das barras do Figma, escaladas para fechar o total 528000.
 */
export const EXPENSE_ANALYSIS_MOCK: ExpenseAnalysisData = {
  year: 2026,
  month: 12,
  monthLabel: 'Dezembro de 2026',
  depositsCents: 998000,
  // TODO(api): vira da flag `is_fixed`; nao derivar de grupo.
  fixedExpensesCents: 301500,
  groups: [
    { id: 'essential', name: 'Essencial', tone: 'dark' },
    { id: 'debts', name: 'Dívidas e imprevistos', tone: 'accent' },
    { id: 'lifestyle', name: 'Estilo de vida', tone: 'secondary' },
    { id: 'financial-health', name: 'Saúde financeira', tone: 'primary' },
  ],
  categories: [
    // debts (total 74600)
    { name: 'Empréstimo', groupId: 'debts', amountCents: 42000, reviewable: true }, // Figma
    { name: 'Reparos', groupId: 'debts', amountCents: 32600, reviewable: true }, // Figma
    // lifestyle (total 59270)
    { name: 'Presentes', groupId: 'lifestyle', amountCents: 23900, reviewable: true }, // Figma
    { name: 'Academia', groupId: 'lifestyle', amountCents: 14900, reviewable: true }, // Figma
    { name: 'Restaurantes', groupId: 'lifestyle', amountCents: 14670, reviewable: true }, // Figma
    { name: 'Assinaturas', groupId: 'lifestyle', amountCents: 5800, reviewable: true }, // inferido (fecha 59270; fora do top 5)
    // essential (total 349130)
    { name: 'Moradia', groupId: 'essential', amountCents: 184800, reviewable: false }, // inferido
    { name: 'Alimentação', groupId: 'essential', amountCents: 99330, reviewable: false }, // inferido
    { name: 'Transporte', groupId: 'essential', amountCents: 65000, reviewable: false }, // inferido
    // financial-health (total 45000)
    { name: 'Reserva de emergência', groupId: 'financial-health', amountCents: 45000, reviewable: false }, // inferido
  ],
  daily: [
    { day: 1, amountCents: 0 },
    { day: 2, amountCents: 0 },
    { day: 3, amountCents: 0 },
    { day: 4, amountCents: 0 },
    { day: 5, amountCents: 0 },
    { day: 6, amountCents: 211500 }, // Figma (pico)
    { day: 7, amountCents: 0 },
    { day: 8, amountCents: 0 },
    { day: 9, amountCents: 43567 }, // inferido
    { day: 10, amountCents: 0 },
    { day: 11, amountCents: 0 },
    { day: 12, amountCents: 21783 }, // inferido
    { day: 13, amountCents: 0 },
    { day: 14, amountCents: 11532 }, // inferido
    { day: 15, amountCents: 0 },
    { day: 16, amountCents: 46130 }, // inferido
    { day: 17, amountCents: 0 },
    { day: 18, amountCents: 42285 }, // inferido
    { day: 19, amountCents: 0 },
    { day: 20, amountCents: 25628 }, // inferido
    { day: 21, amountCents: 15377 }, // inferido
    { day: 22, amountCents: 0 },
    { day: 23, amountCents: 24347 }, // inferido
    { day: 24, amountCents: 0 },
    { day: 25, amountCents: 33316 }, // inferido
    { day: 26, amountCents: 0 },
    { day: 27, amountCents: 8969 }, // inferido
    { day: 28, amountCents: 0 },
    { day: 29, amountCents: 17938 }, // inferido
    { day: 30, amountCents: 25628 }, // inferido
    { day: 31, amountCents: 0 },
  ],
};
