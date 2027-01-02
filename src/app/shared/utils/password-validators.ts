import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

/**
 * Valida o tamanho da senha (8 a 72). Vazio/null/nao-string retorna `null`: o tamanho nao exige
 * preenchimento, cada form decide se a senha e obrigatoria (`Validators.required`).
 * Usa `value.length` (UTF-16), a mesma semantica de `Validators.minLength/maxLength`.
 * Sem `trim`: espacos contam como caracteres da senha.
 * Erro: `{ passwordLength: { min, max, actualLength } }`.
 */
export const passwordLengthValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;
  if (typeof value !== 'string' || value === '') return null;
  const actualLength = value.length;
  if (actualLength < PASSWORD_MIN_LENGTH || actualLength > PASSWORD_MAX_LENGTH) {
    return {
      passwordLength: {
        min: PASSWORD_MIN_LENGTH,
        max: PASSWORD_MAX_LENGTH,
        actualLength,
      },
    };
  }
  return null;
};

/**
 * Validador de grupo: senha e confirmacao (chaves informadas) devem coincidir.
 * Retorna `null` se algum valor nao for string nao vazia ou se algum controle estiver ausente
 * (os validadores de cada campo ja tratam vazios). Sem `trim`. Erro: `{ passwordMismatch: true }`.
 */
export function passwordsMatchValidator(passwordKey: string, confirmKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password = group.get(passwordKey)?.value;
    const confirm = group.get(confirmKey)?.value;
    if (typeof password !== 'string' || password === '') return null;
    if (typeof confirm !== 'string' || confirm === '') return null;
    return password === confirm ? null : { passwordMismatch: true };
  };
}
