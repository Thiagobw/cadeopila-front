import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { formatDateBR } from '../../shared/utils/format';

/**
 * Utilitarios puros da pagina "Meu perfil".
 *
 * E-mail: sem helper proprio. A pagina (PR 4) usa `Validators.required + Validators.email`
 * direto, como `signup-form.ts` e `login-form.ts`.
 */

export const PROFILE_PASSWORD_MIN_LENGTH = 8;
export const PROFILE_PASSWORD_MAX_LENGTH = 72;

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
 * Valida o tamanho da senha (8 a 72). Vazio/null retorna `null` (campo opcional; o form decide
 * exigir ou nao quando a secao esta expandida).
 * Usa `value.length` (UTF-16), a mesma semantica de `Validators.minLength/maxLength`.
 * Sem `trim`: espacos contam como caracteres da senha.
 */
export const profilePasswordLengthValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value === '') return null;
  const actualLength = value.length;
  if (actualLength < PROFILE_PASSWORD_MIN_LENGTH || actualLength > PROFILE_PASSWORD_MAX_LENGTH) {
    return {
      passwordLength: {
        min: PROFILE_PASSWORD_MIN_LENGTH,
        max: PROFILE_PASSWORD_MAX_LENGTH,
        actualLength,
      },
    };
  }
  return null;
};

/**
 * Validador de grupo: nova senha e confirmacao devem coincidir.
 * O FormGroup deve ter os controles `newPassword` e `confirmNewPassword`.
 * Retorna `null` se algum estiver vazio ou ausente (os validadores de cada campo ja tratam vazios).
 */
export const newPasswordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const newPassword = group.get('newPassword')?.value;
  const confirm = group.get('confirmNewPassword')?.value;
  if (!newPassword || !confirm) return null;
  return newPassword === confirm ? null : { passwordMismatch: true };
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
