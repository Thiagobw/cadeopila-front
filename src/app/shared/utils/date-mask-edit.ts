import { maskDateBR } from './mask-date-br';

/** Entrada de `applyDateMaskEdit`: estado do campo antes e depois da edicao do navegador. */
export interface DateMaskEdit {
  /** Texto do campo ANTES da edicao (snapshot do `beforeinput`). '' se nao houver. */
  readonly previousValue: string;
  /** Texto cru do campo DEPOIS da edicao do navegador (antes da mascara). */
  readonly rawValue: string;
  /** Posicao do caret (`selectionStart`) DEPOIS da edicao do navegador, sobre `rawValue`. */
  readonly caret: number;
  /** `InputEvent.inputType` do evento `input`, se houver. */
  readonly inputType?: string | null;
}

/** Resultado de `applyDateMaskEdit`: texto mascarado e posicao do caret sobre ele. */
export interface DateMaskEditResult {
  readonly value: string;
  readonly caret: number;
}

/** Posicao no texto mascarado logo apos o `digitCount`-esimo digito (0 => 0). */
function caretAfterDigits(masked: string, digitCount: number): number {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < masked.length; i++) {
    if (/\d/.test(masked[i])) seen++;
    if (seen === digitCount) return i + 1;
  }
  return masked.length;
}

/**
 * Logica PURA de edicao de um campo `dd/mm/aaaa`: ajusta Backspace/Delete sobre '/', aplica
 * `maskDateBR` e calcula o caret. Nao le nem escreve DOM; o chamador le `value`/`selectionStart`
 * /`inputType` e escreve `value` e o caret de volta.
 *
 * Entradas (`DateMaskEdit`): `previousValue` (texto antes da edicao), `rawValue` (texto cru
 * depois da edicao), `caret` (posicao depois da edicao, sobre `rawValue`; normalizado para
 * `[0, rawValue.length]`) e `inputType` opcional.
 *
 * Retorno (`DateMaskEditResult`): `value` mascarado e `caret` em `[0, value.length]`, logo
 * apos o mesmo numero de digitos que havia antes do caret.
 *
 * Ajuste sobre '/': Backspace (`deleteContentBackward`) que removeu exatamente uma '/' tambem
 * remove o digito anterior (o caret recua 1), para nunca "travar". Delete
 * (`deleteContentForward`) que removeu exatamente uma '/' tambem remove o digito seguinte
 * (caret fixo). As duas regras sao mutuamente exclusivas por `inputType`.
 *
 * Exemplos:
 * - '30/12', caret 2 (antes da barra removida), Backspace => `{ value: '31/2', caret: 1 }`.
 * - '30/12', caret 2, Delete => `{ value: '30/2', caret: 2 }`.
 * - previous '30', raw '301', caret 3 => `{ value: '30/1', caret: 4 }`.
 * - raw '30122026', caret 8 (colagem) => `{ value: '30/12/2026', caret: 10 }`.
 *
 * Bordas: sem ajuste quando `inputType` e ausente/null/outro, quando `previousValue` e vazio,
 * quando ha selecao multipla (`rawValue.length` diferente de `previousValue.length - 1`) ou
 * quando o caractere removido nao era '/'; nesses casos so a mascara e aplicada. O Backspace
 * exige `caret > 0`; o Delete, como sempre, nao.
 */
export function applyDateMaskEdit(edit: DateMaskEdit): DateMaskEditResult {
  const previous = edit.previousValue;
  let raw = edit.rawValue;
  let caret = Math.min(Math.max(edit.caret, 0), raw.length);

  // Backspace sobre '/': remove tambem o digito anterior para nunca "travar".
  if (
    edit.inputType === 'deleteContentBackward' &&
    raw.length === previous.length - 1 &&
    caret > 0 &&
    previous[caret] === '/' &&
    raw === previous.slice(0, caret) + previous.slice(caret + 1)
  ) {
    raw = previous.slice(0, caret - 1) + previous.slice(caret + 1);
    caret -= 1;
  }

  // Delete sobre '/': simetrico ao Backspace, remove tambem o digito seguinte (caret fixo).
  if (
    edit.inputType === 'deleteContentForward' &&
    raw.length === previous.length - 1 &&
    previous[caret] === '/' &&
    raw === previous.slice(0, caret) + previous.slice(caret + 1)
  ) {
    raw = previous.slice(0, caret) + previous.slice(caret + 2);
  }

  const digitsBeforeCaret = raw.slice(0, caret).replace(/\D/g, '').length;
  const value = maskDateBR(raw);
  return { value, caret: caretAfterDigits(value, digitsBeforeCaret) };
}
