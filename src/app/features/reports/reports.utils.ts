import type { Transaction } from '../../shared/models/transaction';
import { filterTransactions, summarizeTransactions } from '../../shared/utils/transaction-query';
import { parseDateBR } from '../../shared/utils/parse-date-br';
import {
  END_BEFORE_START_MESSAGE,
  INVALID_DATE_MESSAGE,
  REPORT_FORMAT_OPTIONS,
  type ReportFormat,
  type ReportFormatOption,
  type ReportPeriodRange,
  type ReportRange,
  type ReportRangeValidation,
  type ReportStatusCounts,
} from './reports.models';

const MONTH_KEY = /^(\d{4})-(\d{2})$/;
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Opcao de formato pelo id. Lookup em `REPORT_FORMAT_OPTIONS`; o ultimo retorno (primeira
 * opcao) so existe para satisfazer o tipo, pois `ReportFormat` e fechado.
 */
export function getReportFormatOption(id: ReportFormat): ReportFormatOption {
  return REPORT_FORMAT_OPTIONS.find((option) => option.id === id) ?? REPORT_FORMAT_OPTIONS[0];
}

/**
 * Converte a chave de mes `'YYYY-MM'` (valor do `app-select`, ex.: '2026-12') no periodo
 * completo em `dd/mm/aaaa`: `{ from: '01/12/2026', to: '31/12/2026' }`.
 *
 * Regex estrita `^\d{4}-\d{2}$`, mes 01..12, ano >= 1. Chave invalida (vazia, '2026-13',
 * '2026-1', '0000-12', espacos etc.) => `null`. Ultimo dia via tabela de dias por mes +
 * bissexto (divisivel por 4 e nao por 100, ou por 400), SEM `Date` (quirk de anos 1-99).
 */
export function monthToPeriodRange(monthKey: string): ReportPeriodRange | null {
  const match = MONTH_KEY.exec(monthKey);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 1 || month < 1 || month > 12) return null;

  const lastDay = month === 2 && isLeapYear(year) ? 29 : DAYS_IN_MONTH[month - 1];
  return {
    from: `01/${match[2]}/${match[1]}`,
    to: `${String(lastDay).padStart(2, '0')}/${match[2]}/${match[1]}`,
  };
}

/**
 * Valida o periodo digitado (`dd/mm/aaaa`) com `parseDateBR`.
 *
 * - Campo vazio ou so espacos e INVALIDO (ambas as datas sao obrigatorias para gerar o
 *   relatorio): erro `INVALID_DATE_MESSAGE`. A UI decide QUANDO exibir o erro (ex.: so apos
 *   interacao), mas SEMPRE trata `range === null` como "sem totais (EM_DASH) e Baixar
 *   relatorio desabilitado".
 * - `fromError` e `toError` sao independentes (podem vir os dois).
 * - `rangeError = END_BEFORE_START_MESSAGE` somente se AMBAS as datas sao validas e
 *   `from > to` (comparacao de strings ISO). `from === to` e valido.
 * - `range` (ISO `YYYY-MM-DD`) so existe quando nao ha nenhum erro; senao `null`.
 */
export function validateReportRange(fromText: string, toText: string): ReportRangeValidation {
  const from = parseDateBR(fromText);
  const to = parseDateBR(toText);

  const fromError = from === null ? INVALID_DATE_MESSAGE : null;
  const toError = to === null ? INVALID_DATE_MESSAGE : null;
  const rangeError = from !== null && to !== null && from > to ? END_BEFORE_START_MESSAGE : null;

  const range: ReportRange | null =
    from !== null && to !== null && rangeError === null ? { from, to } : null;

  return { fromError, toError, rangeError, range };
}

/**
 * Contagem de transacoes aprovadas/rejeitadas no intervalo ISO (inclusivo).
 *
 * `range === null` (periodo invalido ou incompleto) => `null` (a UI mostra EM_DASH). Intervalo
 * valido sem transacoes => `{ approved: 0, rejected: 0 }`. Reusa `filterTransactions` e
 * `summarizeTransactions` (sem duplicar regras) e nao muta `items`.
 */
export function countReportStatuses(
  items: readonly Transaction[],
  range: ReportRange | null,
): ReportStatusCounts | null {
  if (range === null) return null;

  const summary = summarizeTransactions(
    filterTransactions(items, { from: range.from, to: range.to }),
  );
  return { approved: summary.approvedCount, rejected: summary.rejectedCount };
}
