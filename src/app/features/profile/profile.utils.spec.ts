import { FormControl, FormGroup } from '@angular/forms';

import {
  PROFILE_PASSWORD_MAX_LENGTH,
  PROFILE_PASSWORD_MIN_LENGTH,
  formatProfileDate,
  newPasswordsMatch,
  profileNameValidator,
  profilePasswordLengthValidator,
} from './profile.utils';

describe('profile.utils', () => {
  describe('constantes de senha', () => {
    it('exporta limites 8 e 72', () => {
      expect(PROFILE_PASSWORD_MIN_LENGTH).toBe(8);
      expect(PROFILE_PASSWORD_MAX_LENGTH).toBe(72);
    });
  });

  describe('profileNameValidator', () => {
    const run = (value: string | null) => profileNameValidator(new FormControl(value));

    it('aceita texto com conteudo, inclusive com espacos nas pontas', () => {
      expect(run('Camila Martins')).toBeNull();
      expect(run('  Camila  ')).toBeNull();
    });

    it('delega vazio ao required do form', () => {
      expect(run('')).toBeNull();
      expect(run(null)).toBeNull();
    });

    it('rejeita texto composto so de espacos', () => {
      expect(run('   ')).toEqual({ nameBlank: true });
      expect(run('\t ')).toEqual({ nameBlank: true });
    });
  });

  describe('profilePasswordLengthValidator', () => {
    const run = (value: string | null) => profilePasswordLengthValidator(new FormControl(value));

    it('trata vazio/null como opcional', () => {
      expect(run('')).toBeNull();
      expect(run(null)).toBeNull();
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
  });

  describe('newPasswordsMatch', () => {
    const group = (newPassword: string | null, confirmNewPassword: string | null) =>
      new FormGroup({
        newPassword: new FormControl(newPassword),
        confirmNewPassword: new FormControl(confirmNewPassword),
      });

    it('retorna null quando iguais', () => {
      expect(newPasswordsMatch(group('abcdefgh', 'abcdefgh'))).toBeNull();
    });

    it('retorna passwordMismatch quando diferentes', () => {
      expect(newPasswordsMatch(group('abcdefgh', 'abcdefgX'))).toEqual({ passwordMismatch: true });
    });

    it('retorna null quando algum ou ambos vazios', () => {
      expect(newPasswordsMatch(group('abcdefgh', ''))).toBeNull();
      expect(newPasswordsMatch(group('', 'abcdefgh'))).toBeNull();
      expect(newPasswordsMatch(group('', ''))).toBeNull();
      expect(newPasswordsMatch(group(null, null))).toBeNull();
    });

    it('retorna null sem lancar quando os controles nao existem', () => {
      const empty = new FormGroup({});
      expect(() => newPasswordsMatch(empty)).not.toThrow();
      expect(newPasswordsMatch(empty)).toBeNull();
    });
  });

  describe('formatProfileDate', () => {
    it('formata ISO YYYY-MM-DD como dd/mm/aaaa', () => {
      expect(formatProfileDate('2025-02-01')).toBe('01/02/2025');
      expect(formatProfileDate('2025-04-02')).toBe('02/04/2025');
    });

    it('ignora espacos nas pontas', () => {
      expect(formatProfileDate('  2025-02-01  ')).toBe('01/02/2025');
    });

    it('retorna null para ausente ou invalido', () => {
      expect(formatProfileDate(null)).toBeNull();
      expect(formatProfileDate(undefined)).toBeNull();
      expect(formatProfileDate('')).toBeNull();
      expect(formatProfileDate('   ')).toBeNull();
      expect(formatProfileDate('not-a-date')).toBeNull();
      expect(formatProfileDate('2025-02-30')).toBeNull();
      expect(formatProfileDate('2025-13-01')).toBeNull();
    });

    it('nao desloca por fuso horario', () => {
      expect(formatProfileDate('2026-01-01')).toBe('01/01/2026');
      expect(formatProfileDate('2026-12-31')).toBe('31/12/2026');
      expect(formatProfileDate('2025-02-01T23:59:59-03:00')).toBe('01/02/2025');
    });
  });
});
