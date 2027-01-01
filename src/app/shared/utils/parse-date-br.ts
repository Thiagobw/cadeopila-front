const BR_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Converte `dd/mm/aaaa` para ISO `YYYY-MM-DD`; retorna `null` se invalido.
 *
 * Aceita exatamente `\d{2}/\d{2}/\d{4}` (trim so nas pontas) e valida o calendario real
 * SEM usar `Date` (tabela de dias por mes + bissexto: divisivel por 4 e nao por 100, ou por
 * 400). Ano 0000 e rejeitado. Formatos soltos ('1/2/2026', '2026-12-01', letras, vazio)
 * sao rejeitados.
 *
 * Decisao registrada: incluido no PR 5 para o PR 7 (campos De/Ate) reutilizar.
 */
export function parseDateBR(text: string): string | null {
  const match = BR_DATE.exec(text.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1) return null;

  const maxDay = month === 2 && isLeapYear(year) ? 29 : DAYS_IN_MONTH[month - 1];
  if (day > maxDay) return null;

  return `${match[3]}-${match[2]}-${match[1]}`;
}
