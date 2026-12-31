import type { IconName } from '../components/atoms/icon/icon';

export const TRANSACTION_CATEGORIES = [
  'Alimentação',
  'Depósito',
  'Transporte',
  'Lazer',
  'Serviços',
  'Moradia',
  'Outros',
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export const CATEGORY_ICONS: Readonly<Record<TransactionCategory, IconName>> = {
  Alimentação: 'cart',
  Depósito: 'arrow-in',
  Transporte: 'car',
  Lazer: 'cinema',
  Serviços: 'briefcase',
  Moradia: 'home',
  Outros: 'box',
};

const FALLBACK_ICON: IconName = 'box';

/**
 * Resolve o icone de uma categoria na CONSTRUCAO dos dados (mocks e futuros adapters).
 *
 * Nao e chamado na renderizacao: `Transaction.icon` e a fonte de verdade e a tabela le `item.icon`.
 *
 * Contrato: match EXATO apos `trim()`; sem normalizacao de caixa ou acentos
 * ('lazer' e 'Alimentacao' nao casam). Categoria desconhecida ou vazia cai em 'box'
 * (o mesmo icone de "Outros"). Chaves herdadas do prototipo ('constructor', '__proto__')
 * nao resolvem: a busca usa `Object.hasOwn`.
 */
export function resolveCategoryIcon(category: string): IconName {
  const key = category.trim();
  return Object.hasOwn(CATEGORY_ICONS, key)
    ? CATEGORY_ICONS[key as TransactionCategory]
    : FALLBACK_ICON;
}
