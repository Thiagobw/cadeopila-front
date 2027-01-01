import type { PaginatedResult } from './transactions.models';

export const DEFAULT_PAGE_SIZE = 10;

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
