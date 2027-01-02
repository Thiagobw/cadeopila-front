import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { formatDateBR } from '../../shared/utils/format';

/**
 * Utilitarios puros da pagina "Meu perfil".
 *
 * E-mail: sem helper proprio. A pagina (PR 4) usa `Validators.required + Validators.email`
 * direto, como `signup-form.ts` e `login-form.ts`.
 */

const EM_DASH = '—';

/**
 * Rejeita nome composto apenas de espacos (`{ nameBlank: true }`).
 * Vazio/null retorna `null`: o `required` do form cobre esse caso (mesma divisao do signup).
 * Nao altera nem faz `trim` do valor armazenado.
 */
export const profileNameValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value === '') return null;
  return value.trim() === '' ? { nameBlank: true } : null;
};

/**
 * Formata data ISO `YYYY-MM-DD` como `dd/mm/aaaa`. Ausente/vazio/invalido retorna `null`.
 * Duplica a convencao de `formatUserCreatedAt` de proposito: promover para `shared` so com 2o consumidor real.
 */
export function formatProfileDate(isoDate: string | null | undefined): string | null {
  const trimmed = isoDate?.trim();
  if (!trimmed) return null;
  const formatted = formatDateBR(trimmed);
  return formatted === EM_DASH ? null : formatted;
}
