import type { Transaction } from '../../shared/models/transaction';
import { formatCurrencyBRL } from '../../shared/utils/format';
import type { PaginatedResult, TransactionFilters, TransactionsSummary } from './transactions.models';

export const DEFAULT_PAGE_SIZE = 10;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MINUS = '−'; // U+2212, o mesmo de formatCurrencyBRL

/**
 * Valor absoluto em centavos inteiros. Trabalha em abs para evitar `Math.round(-0.5) === -0`.
 * Somas sao feitas em centavos e convertidas para reais so na saida (`cents / 100`).
 *
 * Contrato: `amount` em reais com NO MAXIMO 2 casas decimais (centavos). Valores com 3+ casas
 * seguem o arredondamento binario de `toFixed(2)` (expansao binaria exata do double) e PODEM
 * divergir em 1 centavo do texto exibido por Intl/`formatCurrencyBRL` (que arredonda a partir
 * da representacao decimal mais curta). Exemplos: 1.005 exibe R$ 1,01 mas toCents = 100;
 * 0.015 exibe 0,02 mas toCents = 1; 2.675 exibe 2,68 mas toCents = 267; 1.255 exibe 1,26 mas
 * toCents = 125.
 *
 * Consequencia: `transactionType` segue o texto exibido (fonte unica `formatCurrencyBRL`),
 * enquanto os totais do sumario seguem `toCents`. Ambos so sao garantidamente consistentes
 * para valores em centavos.
 */
function toCents(amount: number): number {
  return Math.round(Number(Math.abs(amount).toFixed(2)) * 100);
}

/**
 * Tipo da transacao derivado da MESMA regra de exibicao: fonte unica e `formatCurrencyBRL`
 * (D6). Primeiro caractere: U+2212 => expense; '+' => deposit; demais ('R$...' zero e '—'
 * nao finito) => neutral. Assim 0, -0 e |x| < 0,005 (que exibem R$ 0,00) sao neutral.
 */
export function transactionType(amount: number): 'deposit' | 'expense' | 'neutral' {
  const first = formatCurrencyBRL(amount, { signed: true }).charAt(0);
  if (first === MINUS) return 'expense';
  if (first === '+') return 'deposit';
  return 'neutral';
}

/** Limite valido apenas se `YYYY-MM-DD` (formato; nao valida calendario). Senao => sem limite. */
function validBound(value: string | null | undefined): string | null {
  return typeof value === 'string' && ISO_DATE.test(value) ? value : null;
}

/**
 * Filtra sem mutar a entrada, preservando a ordem; sempre retorna um novo array.
 * - type/status ausentes ou 'all' => sem filtro (neutral entra so em 'all').
 * - from/to: comparacao direta de strings ISO (sem `Date`), inclusivos. Vazio, undefined,
 *   null ou malformado (fora de /^\d{4}-\d{2}-\d{2}$/) => sem esse limite.
 * - from > to (ambos validos) => [].
 */
export function filterTransactions(
  items: readonly Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const type = filters.type ?? 'all';
  const status = filters.status ?? 'all';
  const from = validBound(filters.from);
  const to = validBound(filters.to);

  if (from !== null && to !== null && from > to) return [];

  return items.filter((item) => {
    if (type !== 'all' && transactionType(item.amount) !== type) return false;
    if (status !== 'all' && item.status !== status) return false;
    if (from !== null && item.date < from) return false;
    if (to !== null && item.date > to) return false;
    return true;
  });
}

/**
 * Sumario sobre o conjunto recebido (valores em reais, absolutos, sem sinal).
 * - Volume/maior/menor aprovados: so APROVADAS; rejeitadas so em rejectedCount/rejectedVolume.
 * - Contagens por status sempre contam a transacao; amount nao finito conta no count mas e
 *   ignorado em volume/maior/menor.
 * - Sem aprovadas validas: largest/smallest = null.
 * - Limites numericos: assume valores monetarios finitos e (em centavos) bem abaixo de
 *   Number.MAX_SAFE_INTEGER. `Number.MAX_VALUE` ou somas alem de MAX_SAFE_INTEGER podem gerar
 *   Infinity ou perda de precisao. Valores individuais nao finitos sao ignorados em
 *   volume/maior/menor (apenas contados por status).
 */
export function summarizeTransactions(items: readonly Transaction[]): TransactionsSummary {
  let approvedCents = 0;
  let rejectedCents = 0;
  let approvedCount = 0;
  let rejectedCount = 0;
  let largest: number | null = null;
  let smallest: number | null = null;

  for (const item of items) {
    const finite = Number.isFinite(item.amount);
    const cents = finite ? toCents(item.amount) : 0;
    if (item.status === 'approved') {
      approvedCount++;
      if (!finite) continue;
      approvedCents += cents;
      if (largest === null || cents > largest) largest = cents;
      if (smallest === null || cents < smallest) smallest = cents;
    } else {
      rejectedCount++;
      rejectedCents += cents;
    }
  }

  return {
    approvedVolume: approvedCents / 100,
    approvedCount,
    rejectedCount,
    largestApproved: largest === null ? null : largest / 100,
    smallestApproved: smallest === null ? null : smallest / 100,
    rejectedVolume: rejectedCents / 100,
  };
}

/**
 * Pagina sem mutar a entrada.
 * - pageSize nao finito ou <= 0 => 10; senao `Math.max(1, Math.floor(pageSize))`.
 * - totalPages = max(1, ceil(total / pageSize)): lista vazia => totalPages 1, currentPage 1,
 *   items [] (contrato da molecule `app-pagination`).
 * - currentPage nao finito => 1; senao clamp(floor, 1, totalPages).
 */
export function paginate<T>(
  items: readonly T[],
  currentPage: number,
  pageSize: number = DEFAULT_PAGE_SIZE,
): PaginatedResult<T> {
  const size =
    Number.isFinite(pageSize) && pageSize > 0 ? Math.max(1, Math.floor(pageSize)) : DEFAULT_PAGE_SIZE;
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const page = Number.isFinite(currentPage)
    ? Math.min(totalPages, Math.max(1, Math.floor(currentPage)))
    : 1;
  const start = (page - 1) * size;

  return {
    items: items.slice(start, start + size),
    totalItems,
    totalPages,
    currentPage: page,
    pageSize: size,
  };
}
