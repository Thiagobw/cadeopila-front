import { FormControl, FormGroup } from '@angular/forms';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  passwordLengthValidator,
  passwordsMatchValidator,
} from './password-validators';

describe('password-validators', () => {
  describe('constantes de senha', () => {
    it('exporta limites 8 e 72', () => {
      expect(PASSWORD_MIN_LENGTH).toBe(8);
      expect(PASSWORD_MAX_LENGTH).toBe(72);
    });
  });

  describe('passwordLengthValidator', () => {
    const run = (value: unknown) => passwordLengthValidator(new FormControl(value));

    it('trata vazio/null como opcional', () => {
      expect(run('')).toBeNull();
      expect(run(null)).toBeNull();
    });

    it('ignora valor que nao e string', () => {
      expect(run(123)).toBeNull();
      expect(run(undefined)).toBeNull();
    });

    it('rejeita 7 caracteres', () => {
      expect(run('a'.repeat(7))).toEqual({
        passwordLength: { min: 8, max: 72, actualLength: 7 },
      });
    });

    it('aceita 8 e 72 caracteres', () => {
      expect(run('a'.repeat(8))).toBeNull();
      expect(run('a'.repeat(72))).toBeNull();
    });

    it('rejeita 73 caracteres', () => {
      expect(run('a'.repeat(73))).toEqual({
        passwordLength: { min: 8, max: 72, actualLength: 73 },
      });
    });

    it('nao aplica trim: 8 espacos validos, 7 espacos invalidos', () => {
      expect(run(' '.repeat(8))).toBeNull();
      expect(run(' '.repeat(7))).toEqual({
        passwordLength: { min: 8, max: 72, actualLength: 7 },
      });
    });

    it('aceita espacos internos', () => {
      expect(run('minha senha segura')).toBeNull();
    });

    it('conta em unidades UTF-16 (emoji vale 2)', () => {
      expect(run('a'.repeat(6) + '\u{1F600}')).toBeNull();
      expect(run('a'.repeat(5) + '\u{1F600}')).toEqual({
        passwordLength: { min: 8, max: 72, actualLength: 7 },
      });
    });
  });

  describe('passwordsMatchValidator', () => {
    const KEY_PAIRS = [
      ['newPassword', 'confirmNewPassword'],
      ['password', 'confirmPassword'],
    ] as const;

    describe.each(KEY_PAIRS)('com chaves %s / %s', (passwordKey, confirmKey) => {
      const validator = passwordsMatchValidator(passwordKey, confirmKey);
      const group = (password: unknown, confirm: unknown) =>
        new FormGroup({
          [passwordKey]: new FormControl(password),
          [confirmKey]: new FormControl(confirm),
        });

      it('retorna null quando iguais', () => {
        expect(validator(group('abcdefgh', 'abcdefgh'))).toBeNull();
      });

      it('retorna passwordMismatch quando diferentes', () => {
        expect(validator(group('abcdefgh', 'abcdefgX'))).toEqual({ passwordMismatch: true });
      });

      it('retorna null quando algum ou ambos vazios', () => {
        expect(validator(group('abcdefgh', ''))).toBeNull();
        expect(validator(group('', 'abcdefgh'))).toBeNull();
        expect(validator(group('', ''))).toBeNull();
        expect(validator(group(null, null))).toBeNull();
        expect(validator(group(null, 'abcdefgh'))).toBeNull();
        expect(validator(group('abcdefgh', undefined))).toBeNull();
      });

      it('retorna null quando algum valor nao e string', () => {
        expect(validator(group(123, 'abcdefgh'))).toBeNull();
        expect(validator(group('abcdefgh', 123))).toBeNull();
        expect(validator(group(123, 456))).toBeNull();
      });

      it('retorna null sem lancar quando os controles nao existem', () => {
        const empty = new FormGroup({});
        expect(() => validator(empty)).not.toThrow();
        expect(validator(empty)).toBeNull();
      });

      it('retorna null sem lancar quando so um controle existe', () => {
        const partial = new FormGroup({ [passwordKey]: new FormControl('abcdefgh') });
        expect(() => validator(partial)).not.toThrow();
        expect(validator(partial)).toBeNull();
      });
    });

    it('le apenas as chaves informadas', () => {
      const validator = passwordsMatchValidator('password', 'confirmPassword');
      const other = new FormGroup({
        newPassword: new FormControl('abcdefgh'),
        confirmNewPassword: new FormControl('abcdefgX'),
      });
      expect(validator(other)).toBeNull();
    });
  });
});
