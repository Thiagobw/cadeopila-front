/**
 * Mascara `dd/mm/aaaa` para digitacao incremental.
 *
 * Extrai so os digitos, trunca em 8 e insere '/' somente ENTRE grupos (dd, dd/mm, dd/mm/aaaa),
 * isto e, apenas quando ha digitos depois do separador: '30' -> '30'; '301' -> '30/1';
 * '30122026' -> '30/12/2026'; '30/12/2026999' -> '30/12/2026'; 'a1b2' -> '12'.
 * Nunca termina com '/', e idempotente.
 */
export function maskDateBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4);
  return [day, month, year].filter((part) => part.length > 0).join('/');
}
