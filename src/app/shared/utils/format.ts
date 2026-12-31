const NBSP = ' ';
const MINUS = '−';
const EM_DASH = '—';

function formatAbs(abs: number, fractionDigits: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
    .format(abs)
    .replace(/[\s  ]/g, '');
}

function isZeroText(text: string): boolean {
  return !/[1-9]/.test(text);
}

export function formatCurrencyBRL(
  value: number,
  options: { signed?: boolean } = {},
): string {
  if (!Number.isFinite(value)) return EM_DASH;

  const abs = formatAbs(Math.abs(value), 2);
  const body = `R$${NBSP}${abs}`;
  if (isZeroText(abs)) return body;
  if (value < 0) return `${MINUS}${NBSP}${body}`;
  return options.signed ? `+${NBSP}${body}` : body;
}

function sanitizeFractionDigits(digits: number | undefined): number {
  if (digits === undefined || !Number.isFinite(digits)) return 1;
  return Math.min(100, Math.max(0, Math.trunc(digits)));
}

export function formatPercent(
  value: number,
  options: { fractionDigits?: number; signed?: boolean } = {},
): string {
  if (!Number.isFinite(value)) return EM_DASH;

  const abs = formatAbs(Math.abs(value), sanitizeFractionDigits(options.fractionDigits));
  const body = `${abs}%`;
  if (isZeroText(abs)) return body;
  if (value < 0) return `${MINUS}${body}`;
  return options.signed ? `+${body}` : body;
}

function pad(n: number, width: number): string {
  return String(n).padStart(width, '0');
}

function fromComponents(year: number, month: number, day: number): string {
  const check = new Date(year, month - 1, day);
  const valid =
    check.getFullYear() === year &&
    check.getMonth() === month - 1 &&
    check.getDate() === day;
  return valid ? `${pad(day, 2)}/${pad(month, 2)}/${pad(year, 4)}` : EM_DASH;
}

export function formatDateBR(value: Date | string): string {
  if (typeof value === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value);
    if (!match) return EM_DASH;
    return fromComponents(Number(match[1]), Number(match[2]), Number(match[3]));
  }

  if (Number.isNaN(value.getTime())) return EM_DASH;
  return fromComponents(value.getFullYear(), value.getMonth() + 1, value.getDate());
}

function sanitizeCompactDigits(digits: number | undefined): number {
  if (digits === undefined || !Number.isFinite(digits)) return 1;
  return Math.min(20, Math.max(0, Math.trunc(digits)));
}

export function formatCompactNumber(
  value: number,
  options: { maximumFractionDigits?: number } = {},
): string {
  if (!Number.isFinite(value)) return EM_DASH;

  const body = new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: sanitizeCompactDigits(options.maximumFractionDigits),
  })
    .format(Math.abs(value))
    .replace(/[\s  ]/g, NBSP);
  if (isZeroText(body)) return '0';
  return value < 0 ? `${MINUS}${body}` : body;
}
