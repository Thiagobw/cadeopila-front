export type ReportFormat = 'pdf' | 'xlsx' | 'csv';

export interface ReportFormatOption {
  readonly id: ReportFormat;
  readonly label: string;
  readonly hint: string;
}

export const REPORT_FORMAT_OPTIONS: readonly ReportFormatOption[] = [
  { id: 'pdf', label: 'PDF', hint: 'Documento pronto para leitura e impressão.' },
  { id: 'xlsx', label: 'Excel', hint: 'Planilha compatível com Excel.' },
  { id: 'csv', label: 'CSV', hint: 'Arquivo de texto separado por vírgulas.' },
];

export const DEFAULT_REPORT_FORMAT: ReportFormat = 'pdf';

/**
 * Periodo em formato de EXIBICAO/EDICAO (`dd/mm/aaaa`), como digitado nos campos De/Ate.
 * Nao e garantidamente valido; para o intervalo validado em ISO use `ReportRange`.
 */
export interface ReportPeriodRange {
  readonly from: string;
  readonly to: string;
}

/**
 * Intervalo VALIDADO em ISO `YYYY-MM-DD`, somente quando ambas as datas sao validas e
 * `from <= to`. Diferente de `ReportPeriodRange` (texto `dd/mm/aaaa` de edicao).
 */
export interface ReportRange {
  readonly from: string;
  readonly to: string;
}

export const INVALID_DATE_MESSAGE = 'Data inválida';
export const END_BEFORE_START_MESSAGE = 'Fim antes do início';

export interface ReportRangeValidation {
  readonly fromError: typeof INVALID_DATE_MESSAGE | null;
  readonly toError: typeof INVALID_DATE_MESSAGE | null;
  readonly rangeError: typeof END_BEFORE_START_MESSAGE | null;
  readonly range: ReportRange | null;
}

export interface ReportStatusCounts {
  readonly approved: number;
  readonly rejected: number;
}
